export type BuiltinLlmProviderServerType =
  'openai' | 'anthropic' | 'gemini' | 'kimi' | 'glm' | 'deepseek' | 'qwen';

export type LlmProviderServerType = BuiltinLlmProviderServerType | 'custom' | (string & {});

export interface IProviderSecret {
  apiKey: string;
  baseUrl: string;
  defaultBaseUrl: string;
}

export type ILlmRuntimeSecrets = Record<BuiltinLlmProviderServerType, IProviderSecret>;

export interface IResolvedLlmTarget {
  apiKey: string;
  baseUrl: string;
  clientSuppliedUrl: boolean;
}

export const DEFAULT_PROVIDER_BASE_URLS: Record<BuiltinLlmProviderServerType, string> = {
  openai: 'https://api.openai.com/v1',
  anthropic: 'https://api.anthropic.com',
  gemini: 'https://generativelanguage.googleapis.com/v1beta',
  kimi: 'https://api.moonshot.cn/v1',
  glm: 'https://open.bigmodel.cn/api/paas/v4',
  deepseek: 'https://api.deepseek.com/v1',
  qwen: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
};

export const BUILTIN_PROVIDERS = Object.keys(
  DEFAULT_PROVIDER_BASE_URLS,
) as BuiltinLlmProviderServerType[];

export const normalizeBaseUrl = (value: string): string => value.trim().replace(/\/+$/, '');

export const isBuiltinProvider = (
  provider: LlmProviderServerType,
): provider is BuiltinLlmProviderServerType => {
  return provider in DEFAULT_PROVIDER_BASE_URLS;
};

const readServerBaseUrl = (
  provider: BuiltinLlmProviderServerType,
  secrets: ILlmRuntimeSecrets,
): string => {
  const spec = secrets[provider];
  return normalizeBaseUrl(
    spec.baseUrl || spec.defaultBaseUrl || DEFAULT_PROVIDER_BASE_URLS[provider],
  );
};

const isTrustedProviderUrl = (
  provider: BuiltinLlmProviderServerType,
  candidate: string,
  secrets: ILlmRuntimeSecrets,
): boolean => {
  const normalized = normalizeBaseUrl(candidate);
  return (
    normalized === readServerBaseUrl(provider, secrets) ||
    normalized === DEFAULT_PROVIDER_BASE_URLS[provider]
  );
};

export const resolveLlmTarget = (
  provider: LlmProviderServerType,
  clientKey: string | undefined,
  clientBaseUrl: string | undefined,
  secrets: ILlmRuntimeSecrets,
): IResolvedLlmTarget => {
  const trimmedKey = (clientKey ?? '').trim();
  const trimmedBase = normalizeBaseUrl(clientBaseUrl ?? '');

  if (!isBuiltinProvider(provider)) {
    if (!trimmedKey) {
      throw new Error('自定义接口需要填写你自己的 API Key。');
    }
    if (!trimmedBase) {
      throw new Error('自定义接口需要填写 API Base URL。');
    }
    return {
      apiKey: trimmedKey,
      baseUrl: trimmedBase,
      clientSuppliedUrl: true,
    };
  }

  const serverKey = secrets[provider].apiKey.trim();
  const serverBase = readServerBaseUrl(provider, secrets);

  // .env / server keys take priority, and must never be sent to a client-chosen URL.
  if (serverKey) {
    return {
      apiKey: serverKey,
      baseUrl: serverBase,
      clientSuppliedUrl: false,
    };
  }

  if (!trimmedKey) {
    throw new Error(
      `Missing API key for provider "${provider}". 请在 .env 中配置或于模型设置中填写。`,
    );
  }

  const baseUrl = trimmedBase || serverBase;
  return {
    apiKey: trimmedKey,
    baseUrl,
    clientSuppliedUrl: Boolean(trimmedBase) && !isTrustedProviderUrl(provider, baseUrl, secrets),
  };
};
