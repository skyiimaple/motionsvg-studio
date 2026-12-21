export type LlmProviderServerType = 'openai' | 'anthropic' | 'gemini' | 'custom';

export interface ILlmRuntimeSecrets {
  openaiApiKey: string;
  openaiBaseUrl: string;
  anthropicApiKey: string;
  anthropicBaseUrl: string;
  geminiApiKey: string;
  geminiBaseUrl: string;
}

export interface IResolvedLlmTarget {
  apiKey: string;
  baseUrl: string;
  clientSuppliedUrl: boolean;
}

export const DEFAULT_OPENAI_BASE = 'https://api.openai.com/v1';
export const DEFAULT_ANTHROPIC_BASE = 'https://api.anthropic.com';
export const DEFAULT_GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta';

export const normalizeBaseUrl = (value: string): string => value.trim().replace(/\/+$/, '');

const readServerBaseUrl = (
  provider: LlmProviderServerType,
  secrets: ILlmRuntimeSecrets,
): string => {
  if (provider === 'anthropic') {
    return normalizeBaseUrl(secrets.anthropicBaseUrl || DEFAULT_ANTHROPIC_BASE);
  }
  if (provider === 'gemini') {
    return normalizeBaseUrl(secrets.geminiBaseUrl || DEFAULT_GEMINI_BASE);
  }
  return normalizeBaseUrl(secrets.openaiBaseUrl || DEFAULT_OPENAI_BASE);
};

const readServerApiKey = (provider: LlmProviderServerType, secrets: ILlmRuntimeSecrets): string => {
  if (provider === 'anthropic') {
    return secrets.anthropicApiKey.trim();
  }
  if (provider === 'gemini') {
    return secrets.geminiApiKey.trim();
  }
  if (provider === 'openai') {
    return secrets.openaiApiKey.trim();
  }
  return '';
};

const isTrustedProviderUrl = (
  provider: LlmProviderServerType,
  candidate: string,
  secrets: ILlmRuntimeSecrets,
): boolean => {
  const normalized = normalizeBaseUrl(candidate);
  const serverBase = readServerBaseUrl(provider, secrets);
  if (normalized === serverBase) {
    return true;
  }
  if (provider === 'openai' && normalized === DEFAULT_OPENAI_BASE) {
    return true;
  }
  if (provider === 'anthropic' && normalized === DEFAULT_ANTHROPIC_BASE) {
    return true;
  }
  if (provider === 'gemini' && normalized === DEFAULT_GEMINI_BASE) {
    return true;
  }
  return false;
};

export const resolveLlmTarget = (
  provider: LlmProviderServerType,
  clientKey: string | undefined,
  clientBaseUrl: string | undefined,
  secrets: ILlmRuntimeSecrets,
): IResolvedLlmTarget => {
  const trimmedKey = (clientKey ?? '').trim();
  const trimmedBase = normalizeBaseUrl(clientBaseUrl ?? '');
  const serverBase = readServerBaseUrl(provider, secrets);

  if (provider === 'custom') {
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

  if (trimmedKey) {
    const baseUrl = trimmedBase || serverBase;
    return {
      apiKey: trimmedKey,
      baseUrl,
      clientSuppliedUrl: Boolean(trimmedBase) && !isTrustedProviderUrl(provider, baseUrl, secrets),
    };
  }

  const serverKey = readServerApiKey(provider, secrets);
  if (!serverKey) {
    throw new Error(`Missing API key for provider "${provider}".`);
  }

  return {
    apiKey: serverKey,
    baseUrl: serverBase,
    clientSuppliedUrl: false,
  };
};
