import type { ILlmServerNormalizedResponse, ILlmServerRequestBody } from './llm-provider';

export class PraxisGatewayError extends Error {
  readonly statusCode: number;
  readonly statusMessage: string;

  constructor(statusCode: number, statusMessage: string) {
    super(statusMessage);
    this.name = 'PraxisGatewayError';
    this.statusCode = statusCode;
    this.statusMessage = statusMessage;
  }
}

export const PRAXIS_FREE_PROVIDER_ID = 'praxis-free' as const;
export const DEFAULT_PRAXIS_API_BASE = 'https://api.vorkweb.cn/api/v1';

const CATALOG_CACHE_TTL_MS = 60_000;
const CATALOG_TIMEOUT_MS = 5_000;
const INVOKE_TIMEOUT_MS = 120_000;

export interface IPraxisGatewayConfig {
  apiBase: string;
  token: string;
  freePlatform: string;
  freeModel: string;
}

export interface IPraxisFreeModelOption {
  id: string;
  label: string;
  platformCode: string;
  platformName: string;
  model: string;
}

export interface IPraxisFreeStatus {
  configured: boolean;
  defaultModelId: string;
  models: IPraxisFreeModelOption[];
}

interface IPraxisCatalogPlatform {
  code: string;
  name: string;
  defaultModel: string;
  models: string[];
}

interface ICatalogCacheEntry {
  cacheKey: string;
  expiresAt: number;
  value: IPraxisFreeStatus;
}

let catalogCache: ICatalogCacheEntry | null = null;

export const resetPraxisCatalogCache = (): void => {
  catalogCache = null;
};

export const normalizePraxisApiBase = (raw?: string): string => {
  const trimmed = (raw ?? '').trim().replace(/\/+$/, '');
  if (!trimmed) {
    return DEFAULT_PRAXIS_API_BASE;
  }
  return /\/api\/v\d+$/i.test(trimmed) ? trimmed : `${trimmed}/api/v1`;
};

export const encodePraxisFreeModelId = (platformCode: string, model: string): string => {
  return `${platformCode.trim()}/${model.trim()}`;
};

export const parsePraxisFreeModelId = (
  rawModelId: string | undefined,
  fallbackPlatform?: string,
  fallbackModel?: string,
): { platformCode: string; model: string } => {
  const trimmed = (rawModelId ?? '').trim();
  const slashIdx = trimmed.indexOf('/');
  if (slashIdx > 0 && slashIdx < trimmed.length - 1) {
    return {
      platformCode: trimmed.slice(0, slashIdx).trim(),
      model: trimmed.slice(slashIdx + 1).trim(),
    };
  }
  const platformCode = (fallbackPlatform ?? '').trim();
  const model = trimmed || (fallbackModel ?? '').trim();
  return { platformCode, model };
};

const asRecord = (value: unknown): Record<string, unknown> => {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return {};
};

const unwrapPraxisData = <T>(payload: unknown): T => {
  const record = asRecord(payload);
  if ('data' in record && record.data !== undefined) {
    return record.data as T;
  }
  return payload as T;
};

const readPraxisErrorMessage = (payload: unknown, fallback: string): string => {
  const record = asRecord(payload);
  if (typeof record.message === 'string' && record.message.trim()) {
    return record.message.trim();
  }
  const err = asRecord(record.error);
  if (typeof err.message === 'string' && err.message.trim()) {
    return err.message.trim();
  }
  return fallback;
};

const buildCatalogModels = (
  platforms: IPraxisCatalogPlatform[],
  freePlatform: string,
  freeModel: string,
): IPraxisFreeStatus => {
  const targetPlatform = freePlatform.trim();
  const targetModel = freeModel.trim();
  const filtered = targetPlatform
    ? platforms.filter((item) => item.code === targetPlatform)
    : platforms;

  const models: IPraxisFreeModelOption[] = [];
  const seen = new Set<string>();

  for (const platform of filtered) {
    const rawModels = [
      platform.defaultModel,
      ...(Array.isArray(platform.models) ? platform.models : []),
    ];
    for (const rawModel of rawModels) {
      const model = typeof rawModel === 'string' ? rawModel.trim() : '';
      if (!model) {
        continue;
      }
      const id = encodePraxisFreeModelId(platform.code, model);
      if (seen.has(id)) {
        continue;
      }
      seen.add(id);
      models.push({
        id,
        label: filtered.length > 1 ? `${platform.name} · ${model}` : model,
        platformCode: platform.code,
        platformName: platform.name,
        model,
      });
    }
  }

  if (targetPlatform && targetModel) {
    const explicitId = encodePraxisFreeModelId(targetPlatform, targetModel);
    if (!seen.has(explicitId)) {
      models.unshift({
        id: explicitId,
        label: targetModel,
        platformCode: targetPlatform,
        platformName: targetPlatform,
        model: targetModel,
      });
    }
    return {
      configured: true,
      defaultModelId: explicitId,
      models,
    };
  }

  if (models.length === 0) {
    return {
      configured: false,
      defaultModelId: '',
      models: [],
    };
  }

  const matchedDefault = targetModel
    ? models.find((item) => item.model === targetModel || item.id === targetModel)
    : undefined;

  return {
    configured: true,
    defaultModelId: matchedDefault?.id ?? models[0].id,
    models,
  };
};

const buildStaticFallback = (config: IPraxisGatewayConfig): IPraxisFreeStatus => {
  const platform = config.freePlatform.trim();
  const model = config.freeModel.trim();
  if (!platform || !model) {
    return { configured: false, defaultModelId: '', models: [] };
  }
  const id = encodePraxisFreeModelId(platform, model);
  return {
    configured: true,
    defaultModelId: id,
    models: [
      {
        id,
        label: model,
        platformCode: platform,
        platformName: platform,
        model,
      },
    ],
  };
};

export const fetchPraxisFreeCatalog = async (
  config: IPraxisGatewayConfig,
  fetcher: typeof fetch = fetch,
): Promise<IPraxisFreeStatus> => {
  const token = config.token.trim();
  if (!token) {
    return { configured: false, defaultModelId: '', models: [] };
  }

  const apiBase = normalizePraxisApiBase(config.apiBase);
  const cacheKey = `${apiBase}|${token}|${config.freePlatform.trim()}|${config.freeModel.trim()}`;
  const now = Date.now();
  if (catalogCache && catalogCache.cacheKey === cacheKey && catalogCache.expiresAt > now) {
    return catalogCache.value;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), CATALOG_TIMEOUT_MS);

  try {
    const response = await fetcher(`${apiBase}/ai/catalog`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        'X-Vork-Token': token,
      },
      signal: controller.signal,
    });

    if (!response.ok) {
      return buildStaticFallback(config);
    }

    const payload = (await response.json()) as unknown;
    const rawList = unwrapPraxisData<unknown>(payload);
    const platforms: IPraxisCatalogPlatform[] = Array.isArray(rawList)
      ? rawList
          .map((item) => asRecord(item))
          .filter((item) => typeof item.code === 'string' && item.code.trim().length > 0)
          .map((item) => ({
            code: String(item.code).trim(),
            name:
              typeof item.name === 'string' && item.name.trim()
                ? item.name.trim()
                : String(item.code).trim(),
            defaultModel:
              typeof item.defaultModel === 'string' ? item.defaultModel.trim() : '',
            models: Array.isArray(item.models)
              ? item.models.filter((m): m is string => typeof m === 'string')
              : [],
          }))
      : [];

    const status = buildCatalogModels(platforms, config.freePlatform, config.freeModel);
    catalogCache = {
      cacheKey,
      expiresAt: now + CATALOG_CACHE_TTL_MS,
      value: status,
    };
    return status;
  } catch {
    return buildStaticFallback(config);
  } finally {
    clearTimeout(timer);
  }
};

export const invokePraxisFreeModel = async (
  config: IPraxisGatewayConfig,
  body: ILlmServerRequestBody,
  fetcher: typeof fetch = fetch,
): Promise<ILlmServerNormalizedResponse> => {
  const token = config.token.trim();
  if (!token) {
    throw new PraxisGatewayError(503, '服务端尚未配置 Praxis 免费通道令牌（PRAXIS_AI_TOKEN）。');
  }

  let { platformCode, model } = parsePraxisFreeModelId(
    body.model,
    config.freePlatform,
    config.freeModel,
  );

  if (!platformCode || !model) {
    const catalog = await fetchPraxisFreeCatalog(config, fetcher);
    const fallbackItem =
      catalog.models.find((item) => item.id === catalog.defaultModelId) ?? catalog.models[0];
    if (fallbackItem) {
      platformCode = platformCode || fallbackItem.platformCode;
      model = model || fallbackItem.model;
    }
  }

  if (!platformCode) {
    throw new PraxisGatewayError(
      400,
      '未找到可用的 Praxis 免费模型平台，请检查令牌授权或 PRAXIS_FREE_PLATFORM 配置。',
    );
  }

  const apiBase = normalizePraxisApiBase(config.apiBase);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), INVOKE_TIMEOUT_MS);

  try {
    const response = await fetcher(`${apiBase}/ai/invoke`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'X-Vork-Token': token,
      },
      body: JSON.stringify({
        platformCode,
        ...(model ? { model } : {}),
        ...(body.systemPrompt ? { systemPrompt: body.systemPrompt } : {}),
        messages: Array.isArray(body.messages) ? body.messages : [],
        ...(typeof body.temperature === 'number' ? { temperature: body.temperature } : {}),
        callerApp: 'motionsvg-studio',
      }),
      signal: controller.signal,
    });

    let payload: unknown = null;
    try {
      payload = (await response.json()) as unknown;
    } catch {
      payload = null;
    }

    if (!response.ok) {
      throw new PraxisGatewayError(
        response.status,
        readPraxisErrorMessage(payload, `Praxis 免费网关调用失败（HTTP ${response.status}）`),
      );
    }

    const data = asRecord(unwrapPraxisData<unknown>(payload));
    const content = typeof data.content === 'string' ? data.content : '';
    if (!content) {
      throw new PraxisGatewayError(502, 'Praxis 免费网关返回空内容。');
    }

    const usage = asRecord(data.usage);
    return {
      content,
      usage: {
        inputTokens: typeof usage.promptTokens === 'number' ? usage.promptTokens : undefined,
        outputTokens:
          typeof usage.completionTokens === 'number' ? usage.completionTokens : undefined,
      },
    };
  } catch (err) {
    if (err instanceof PraxisGatewayError) {
      throw err;
    }
    const isAbort =
      (err instanceof DOMException && err.name === 'AbortError') ||
      (err instanceof Error && err.name === 'AbortError');
    throw new PraxisGatewayError(
      isAbort ? 504 : 502,
      isAbort
        ? 'Praxis 免费网关请求超时，请稍后重试。'
        : `Praxis 免费网关连接失败：${err instanceof Error ? err.message : '未知错误'}`,
    );
  } finally {
    clearTimeout(timer);
  }
};
