import type { ILlmServerNormalizedResponse, ILlmServerRequestBody } from './llm-provider';

export class VorkGatewayError extends Error {
  readonly statusCode: number;
  readonly statusMessage: string;

  constructor(statusCode: number, statusMessage: string) {
    super(statusMessage);
    this.name = 'VorkGatewayError';
    this.statusCode = statusCode;
    this.statusMessage = statusMessage;
  }
}

export const VORK_FREE_PROVIDER_ID = 'vork-free' as const;
export const DEFAULT_VORK_SERVER_API_BASE = 'https://api.vorkweb.cn/api/v1';

const CATALOG_CACHE_TTL_MS = 60_000;
const CATALOG_TIMEOUT_MS = 5_000;
const INVOKE_TIMEOUT_MS = 150_000;

export interface IVorkGatewayConfig {
  apiBase: string;
  token: string;
  freePlatform: string;
  freeModel: string;
}

export interface IVorkFreeModelOption {
  id: string;
  label: string;
  platformCode: string;
  platformName: string;
  model: string;
}

export interface IVorkFreeStatus {
  configured: boolean;
  defaultModelId: string;
  models: IVorkFreeModelOption[];
}

interface IVorkCatalogPlatform {
  code: string;
  name: string;
  defaultModel: string;
  models: string[];
}

interface ICatalogCacheEntry {
  cacheKey: string;
  expiresAt: number;
  value: IVorkFreeStatus;
}

let catalogCache: ICatalogCacheEntry | null = null;

export const resetVorkCatalogCache = (): void => {
  catalogCache = null;
};

export const normalizeVorkApiBase = (raw?: string): string => {
  const trimmed = (raw ?? '').trim().replace(/\/+$/, '');
  if (!trimmed) {
    return DEFAULT_VORK_SERVER_API_BASE;
  }
  return /\/api\/v\d+$/i.test(trimmed) ? trimmed : `${trimmed}/api/v1`;
};

export const encodeVorkFreeModelId = (platformCode: string, model: string): string => {
  return `${platformCode.trim()}/${model.trim()}`;
};

export const parseVorkFreeModelId = (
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

const unwrapVorkData = <T>(payload: unknown): T => {
  const record = asRecord(payload);
  if ('data' in record && record.data !== undefined) {
    return record.data as T;
  }
  return payload as T;
};

const readVorkErrorMessage = (payload: unknown, fallback: string): string => {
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
  platforms: IVorkCatalogPlatform[],
  freePlatform: string,
  freeModel: string,
): IVorkFreeStatus => {
  const targetPlatform = freePlatform.trim();
  const targetModel = freeModel.trim();
  const filtered = targetPlatform
    ? platforms.filter((item) => item.code === targetPlatform)
    : platforms;

  const models: IVorkFreeModelOption[] = [];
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
      const id = encodeVorkFreeModelId(platform.code, model);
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
    const explicitId = encodeVorkFreeModelId(targetPlatform, targetModel);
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

const buildStaticFallback = (config: IVorkGatewayConfig): IVorkFreeStatus => {
  const platform = config.freePlatform.trim();
  const model = config.freeModel.trim();
  if (!platform || !model) {
    return { configured: false, defaultModelId: '', models: [] };
  }
  const id = encodeVorkFreeModelId(platform, model);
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

export const fetchVorkFreeCatalog = async (
  config: IVorkGatewayConfig,
  fetcher: typeof fetch = fetch,
): Promise<IVorkFreeStatus> => {
  const token = config.token.trim();
  if (!token) {
    return { configured: false, defaultModelId: '', models: [] };
  }

  const apiBase = normalizeVorkApiBase(config.apiBase);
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
    const rawList = unwrapVorkData<unknown>(payload);
    const platforms: IVorkCatalogPlatform[] = Array.isArray(rawList)
      ? rawList
          .map((item) => asRecord(item))
          .filter((item) => typeof item.code === 'string' && item.code.trim().length > 0)
          .map((item) => ({
            code: String(item.code).trim(),
            name:
              typeof item.name === 'string' && item.name.trim()
                ? item.name.trim()
                : String(item.code).trim(),
            defaultModel: typeof item.defaultModel === 'string' ? item.defaultModel.trim() : '',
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

export const invokeVorkFreeModel = async (
  config: IVorkGatewayConfig,
  body: ILlmServerRequestBody,
  fetcher: typeof fetch = fetch,
): Promise<ILlmServerNormalizedResponse> => {
  const token = config.token.trim();
  if (!token) {
    throw new VorkGatewayError(503, '服务端尚未配置 Vork 免费通道令牌（VORK_SERVER_AI_TOKEN）。');
  }

  let { platformCode, model } = parseVorkFreeModelId(
    body.model,
    config.freePlatform,
    config.freeModel,
  );

  if (!platformCode || !model) {
    const catalog = await fetchVorkFreeCatalog(config, fetcher);
    const fallbackItem =
      catalog.models.find((item) => item.id === catalog.defaultModelId) ?? catalog.models[0];
    if (fallbackItem) {
      platformCode = platformCode || fallbackItem.platformCode;
      model = model || fallbackItem.model;
    }
  }

  if (!platformCode) {
    throw new VorkGatewayError(
      400,
      '未找到可用的 Vork 免费模型平台，请检查令牌授权或 VORK_SERVER_FREE_PLATFORM 配置。',
    );
  }

  const apiBase = normalizeVorkApiBase(config.apiBase);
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
      throw new VorkGatewayError(
        response.status,
        readVorkErrorMessage(payload, `Vork 免费网关调用失败（HTTP ${response.status}）`),
      );
    }

    const data = asRecord(unwrapVorkData<unknown>(payload));
    const content = typeof data.content === 'string' ? data.content : '';
    if (!content) {
      throw new VorkGatewayError(502, 'Vork 免费网关返回空内容。');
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
    if (err instanceof VorkGatewayError) {
      throw err;
    }
    const isAbort =
      (err instanceof DOMException && err.name === 'AbortError') ||
      (err instanceof Error && err.name === 'AbortError');
    throw new VorkGatewayError(
      isAbort ? 504 : 502,
      isAbort
        ? 'Vork 免费网关请求超时，请稍后重试。'
        : `Vork 免费网关连接失败：${err instanceof Error ? err.message : '未知错误'}`,
    );
  } finally {
    clearTimeout(timer);
  }
};

export interface IStreamVorkFreeOptions {
  onDelta?: (delta: string, totalChars: number) => void;
  signal?: AbortSignal;
  fetcher?: typeof fetch;
}

export const streamVorkFreeModel = async (
  config: IVorkGatewayConfig,
  body: ILlmServerRequestBody,
  options: IStreamVorkFreeOptions = {},
): Promise<ILlmServerNormalizedResponse> => {
  const fetcher = options.fetcher ?? fetch;
  const token = config.token.trim();
  if (!token) {
    throw new VorkGatewayError(503, '服务端尚未配置 Vork 免费通道令牌（VORK_SERVER_AI_TOKEN）。');
  }

  let { platformCode, model } = parseVorkFreeModelId(
    body.model,
    config.freePlatform,
    config.freeModel,
  );

  if (!platformCode || !model) {
    const catalog = await fetchVorkFreeCatalog(config, fetcher);
    const fallbackItem =
      catalog.models.find((item) => item.id === catalog.defaultModelId) ?? catalog.models[0];
    if (fallbackItem) {
      platformCode = platformCode || fallbackItem.platformCode;
      model = model || fallbackItem.model;
    }
  }

  if (!platformCode) {
    throw new VorkGatewayError(
      400,
      '未找到可用的 Vork 免费模型平台，请检查令牌授权或 VORK_SERVER_FREE_PLATFORM 配置。',
    );
  }

  const apiBase = normalizeVorkApiBase(config.apiBase);
  const controller = new AbortController();
  let timedOut = false;
  let timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, INVOKE_TIMEOUT_MS);

  const refreshTimeout = (): void => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, INVOKE_TIMEOUT_MS);
  };

  const onExternalAbort = (): void => {
    controller.abort();
  };
  if (options.signal) {
    if (options.signal.aborted) {
      controller.abort();
    } else {
      options.signal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }

  try {
    const response = await fetcher(`${apiBase}/ai/stream`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'text/event-stream',
        'X-Vork-Token': token,
      },
      body: JSON.stringify({
        platformCode,
        ...(model ? { model } : {}),
        ...(body.systemPrompt ? { systemPrompt: body.systemPrompt } : {}),
        messages: Array.isArray(body.messages) ? body.messages : [],
        ...(typeof body.temperature === 'number' ? { temperature: body.temperature } : {}),
        maxTokens: 8192,
        callerApp: 'motionsvg-studio',
      }),
      signal: controller.signal,
    });

    if (!response.ok || !response.body) {
      let payload: unknown = null;
      try {
        payload = (await response.json()) as unknown;
      } catch {
        payload = null;
      }
      throw new VorkGatewayError(
        response.status || 502,
        readVorkErrorMessage(payload, `Vork 免费网关流式调用失败（HTTP ${response.status}）`),
      );
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let content = '';
    let inputTokens: number | undefined;
    let outputTokens: number | undefined;

    const processLine = (line: string): void => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith(':') || !trimmed.startsWith('data:')) {
        return;
      }
      const raw = trimmed.slice(5).trim();
      if (!raw || raw === '[DONE]') {
        return;
      }
      let parsed: Record<string, unknown>;
      try {
        parsed = asRecord(JSON.parse(raw) as unknown);
      } catch {
        return;
      }
      const type = parsed.type;
      if (type === 'delta' && typeof parsed.text === 'string' && parsed.text) {
        content += parsed.text;
        options.onDelta?.(parsed.text, content.length);
      } else if (type === 'usage') {
        const usage = asRecord(parsed.usage);
        if (typeof usage.promptTokens === 'number') {
          inputTokens = usage.promptTokens;
        }
        if (typeof usage.completionTokens === 'number') {
          outputTokens = usage.completionTokens;
        }
      } else if (type === 'error') {
        const message =
          typeof parsed.message === 'string' && parsed.message.trim()
            ? parsed.message.trim()
            : 'Vork 免费网关流式生成失败';
        throw new VorkGatewayError(502, message);
      }
    };

    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done) {
          break;
        }
        refreshTimeout();
        buffer += decoder.decode(value, { stream: true });
        let newlineIdx = buffer.indexOf('\n');
        while (newlineIdx !== -1) {
          const line = buffer.slice(0, newlineIdx);
          buffer = buffer.slice(newlineIdx + 1);
          processLine(line);
          newlineIdx = buffer.indexOf('\n');
        }
      }
      buffer += decoder.decode();
      if (buffer.trim()) {
        processLine(buffer);
      }
    } finally {
      reader.releaseLock();
    }

    if (!content) {
      throw new VorkGatewayError(502, 'Vork 免费网关返回空内容。');
    }

    return {
      content,
      usage: {
        inputTokens,
        outputTokens,
      },
    };
  } catch (err) {
    if (err instanceof VorkGatewayError) {
      throw err;
    }
    const isAbort =
      (err instanceof DOMException && err.name === 'AbortError') ||
      (err instanceof Error && err.name === 'AbortError');
    if (isAbort && !timedOut && options.signal?.aborted) {
      throw err;
    }
    throw new VorkGatewayError(
      timedOut || isAbort ? 504 : 502,
      timedOut || isAbort
        ? 'Vork 免费网关请求超时，请稍后重试。'
        : `Vork 免费网关连接失败：${err instanceof Error ? err.message : '未知错误'}`,
    );
  } finally {
    clearTimeout(timer);
    if (options.signal) {
      options.signal.removeEventListener('abort', onExternalAbort);
    }
  }
};
