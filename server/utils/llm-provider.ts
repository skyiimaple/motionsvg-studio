import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createError } from 'h3';
import { useRuntimeConfig } from '#imports';

export type BuiltinLlmProviderServerType =
  'openai' | 'anthropic' | 'gemini' | 'kimi' | 'glm' | 'deepseek' | 'qwen';

export type LlmProviderServerType = BuiltinLlmProviderServerType | 'custom' | (string & {});

export interface ILlmServerMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ILlmServerRequestBody {
  provider?: LlmProviderServerType;
  model?: string;
  baseUrl?: string;
  apiKey?: string;
  systemPrompt?: string;
  messages?: ILlmServerMessage[];
  temperature?: number;
}

export interface ILlmServerNormalizedResponse {
  content: string;
  usage?: {
    inputTokens?: number;
    outputTokens?: number;
  };
}

export type IConfiguredProvidersStatus = Record<BuiltinLlmProviderServerType, boolean>;

interface IProviderEnvSpec {
  apiKeyEnv: string;
  baseUrlEnv: string;
  configKey: string;
  configBaseUrlKey: string;
  defaultBaseUrl: string;
}

const PROVIDER_ENV_MAP: Record<BuiltinLlmProviderServerType, IProviderEnvSpec> = {
  openai: {
    apiKeyEnv: 'OPENAI_API_KEY',
    baseUrlEnv: 'OPENAI_BASE_URL',
    configKey: 'openaiApiKey',
    configBaseUrlKey: 'openaiBaseUrl',
    defaultBaseUrl: 'https://api.openai.com/v1',
  },
  anthropic: {
    apiKeyEnv: 'ANTHROPIC_API_KEY',
    baseUrlEnv: 'ANTHROPIC_BASE_URL',
    configKey: 'anthropicApiKey',
    configBaseUrlKey: 'anthropicBaseUrl',
    defaultBaseUrl: 'https://api.anthropic.com',
  },
  gemini: {
    apiKeyEnv: 'GEMINI_API_KEY',
    baseUrlEnv: 'GEMINI_BASE_URL',
    configKey: 'geminiApiKey',
    configBaseUrlKey: 'geminiBaseUrl',
    defaultBaseUrl: 'https://generativelanguage.googleapis.com/v1beta',
  },
  kimi: {
    apiKeyEnv: 'KIMI_API_KEY',
    baseUrlEnv: 'KIMI_BASE_URL',
    configKey: 'kimiApiKey',
    configBaseUrlKey: 'kimiBaseUrl',
    defaultBaseUrl: 'https://api.moonshot.cn/v1',
  },
  glm: {
    apiKeyEnv: 'GLM_API_KEY',
    baseUrlEnv: 'GLM_BASE_URL',
    configKey: 'glmApiKey',
    configBaseUrlKey: 'glmBaseUrl',
    defaultBaseUrl: 'https://open.bigmodel.cn/api/paas/v4',
  },
  deepseek: {
    apiKeyEnv: 'DEEPSEEK_API_KEY',
    baseUrlEnv: 'DEEPSEEK_BASE_URL',
    configKey: 'deepseekApiKey',
    configBaseUrlKey: 'deepseekBaseUrl',
    defaultBaseUrl: 'https://api.deepseek.com/v1',
  },
  qwen: {
    apiKeyEnv: 'QWEN_API_KEY',
    baseUrlEnv: 'QWEN_BASE_URL',
    configKey: 'qwenApiKey',
    configBaseUrlKey: 'qwenBaseUrl',
    defaultBaseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
  },
};

const isBuiltinProvider = (
  provider: LlmProviderServerType,
): provider is BuiltinLlmProviderServerType => {
  return provider in PROVIDER_ENV_MAP;
};

const parseDotEnvFile = (): Record<string, string> => {
  const envPath = join(process.cwd(), '.env');
  if (!existsSync(envPath)) {
    return {};
  }
  try {
    const raw = readFileSync(envPath, 'utf8');
    const result: Record<string, string> = {};
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) {
        continue;
      }
      const eqIndex = trimmed.indexOf('=');
      if (eqIndex <= 0) {
        continue;
      }
      const key = trimmed.slice(0, eqIndex).trim();
      let value = trimmed.slice(eqIndex + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1).trim();
      }
      if (key) {
        result[key] = value;
      }
    }
    return result;
  } catch {
    return {};
  }
};

const readServerEnvValue = (envName: string, configKey: string): string => {
  const dotEnv = parseDotEnvFile();
  if (dotEnv[envName]) {
    return dotEnv[envName];
  }
  const procVal = (process.env[envName] ?? '').trim();
  if (procVal) {
    return procVal;
  }
  const config = useRuntimeConfig() as Record<string, unknown>;
  return String(config[configKey] ?? '').trim();
};

export const getConfiguredProviders = (): IConfiguredProvidersStatus => {
  const entries = (Object.keys(PROVIDER_ENV_MAP) as BuiltinLlmProviderServerType[]).map(
    (provider) => {
      const spec = PROVIDER_ENV_MAP[provider];
      const hasKey = Boolean(readServerEnvValue(spec.apiKeyEnv, spec.configKey));
      return [provider, hasKey] as const;
    },
  );
  return Object.fromEntries(entries) as IConfiguredProvidersStatus;
};

const resolveApiKey = (provider: LlmProviderServerType, clientKey?: string): string => {
  // 优先读取 .env / 服务端环境变量中的密钥，未配置时再回退到前端传入的临时密钥
  if (isBuiltinProvider(provider)) {
    const spec = PROVIDER_ENV_MAP[provider];
    const envKey = readServerEnvValue(spec.apiKeyEnv, spec.configKey);
    if (envKey) {
      return envKey;
    }
  }
  return (clientKey ?? '').trim();
};

const resolveBaseUrl = (provider: LlmProviderServerType, customBase?: string): string => {
  const cleaned = (customBase ?? '').trim().replace(/\/+$/, '');
  if (isBuiltinProvider(provider)) {
    const spec = PROVIDER_ENV_MAP[provider];
    const envBase = readServerEnvValue(spec.baseUrlEnv, spec.configBaseUrlKey).replace(/\/+$/, '');
    if (cleaned && cleaned !== spec.defaultBaseUrl) {
      return cleaned;
    }
    return envBase || cleaned || spec.defaultBaseUrl;
  }
  return cleaned || PROVIDER_ENV_MAP.openai.defaultBaseUrl;
};

const callOpenAiCompatible = async (
  baseUrl: string,
  apiKey: string,
  model: string,
  systemPrompt: string,
  messages: ILlmServerMessage[],
  temperature: number,
): Promise<ILlmServerNormalizedResponse> => {
  const endpoint = baseUrl.endsWith('/chat/completions') ? baseUrl : `${baseUrl}/chat/completions`;
  const payloadMessages = [
    ...(systemPrompt ? [{ role: 'system', content: systemPrompt }] : []),
    ...messages.map((item) => ({ role: item.role, content: item.content })),
  ];

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: payloadMessages,
      temperature,
    }),
  });

  const data = (await response.json()) as {
    error?: { message?: string };
    choices?: Array<{ message?: { content?: string } }>;
    usage?: { prompt_tokens?: number; completion_tokens?: number };
  };

  if (!response.ok) {
    throw createError({
      statusCode: response.status,
      statusMessage: data.error?.message || `OpenAI-compatible API error (${response.status})`,
    });
  }

  const content = data.choices?.[0]?.message?.content ?? '';
  if (!content) {
    throw createError({
      statusCode: 502,
      statusMessage: 'Model API returned empty content.',
    });
  }

  return {
    content,
    usage: {
      inputTokens: data.usage?.prompt_tokens,
      outputTokens: data.usage?.completion_tokens,
    },
  };
};

const callAnthropic = async (
  baseUrl: string,
  apiKey: string,
  model: string,
  systemPrompt: string,
  messages: ILlmServerMessage[],
  temperature: number,
): Promise<ILlmServerNormalizedResponse> => {
  const endpoint = baseUrl.endsWith('/v1/messages') ? baseUrl : `${baseUrl}/v1/messages`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model,
      max_tokens: 4096,
      temperature,
      system: systemPrompt,
      messages: messages.map((item) => ({ role: item.role, content: item.content })),
    }),
  });

  const data = (await response.json()) as {
    error?: { message?: string };
    content?: Array<{ type?: string; text?: string }>;
    usage?: { input_tokens?: number; output_tokens?: number };
  };

  if (!response.ok) {
    throw createError({
      statusCode: response.status,
      statusMessage: data.error?.message || `Anthropic API error (${response.status})`,
    });
  }

  const content = (data.content ?? [])
    .filter((block) => block.type === 'text' && typeof block.text === 'string')
    .map((block) => block.text ?? '')
    .join('\n')
    .trim();

  if (!content) {
    throw createError({
      statusCode: 502,
      statusMessage: 'Anthropic API returned empty content.',
    });
  }

  return {
    content,
    usage: {
      inputTokens: data.usage?.input_tokens,
      outputTokens: data.usage?.output_tokens,
    },
  };
};

const callGemini = async (
  baseUrl: string,
  apiKey: string,
  model: string,
  systemPrompt: string,
  messages: ILlmServerMessage[],
  temperature: number,
): Promise<ILlmServerNormalizedResponse> => {
  const safeModel = encodeURIComponent(model);
  const endpoint = `${baseUrl}/models/${safeModel}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const contents = messages.map((item) => ({
    role: item.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: item.content }],
  }));

  const body: Record<string, unknown> = {
    contents,
    generationConfig: {
      temperature,
    },
  };

  if (systemPrompt) {
    body.systemInstruction = {
      parts: [{ text: systemPrompt }],
    };
  }

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  const data = (await response.json()) as {
    error?: { message?: string };
    candidates?: Array<{
      content?: {
        parts?: Array<{ text?: string }>;
      };
    }>;
    usageMetadata?: {
      promptTokenCount?: number;
      candidatesTokenCount?: number;
    };
  };

  if (!response.ok) {
    throw createError({
      statusCode: response.status,
      statusMessage: data.error?.message || `Gemini API error (${response.status})`,
    });
  }

  const parts = data.candidates?.[0]?.content?.parts ?? [];
  const content = parts
    .map((part) => part.text ?? '')
    .join('\n')
    .trim();

  if (!content) {
    throw createError({
      statusCode: 502,
      statusMessage: 'Gemini API returned empty content.',
    });
  }

  return {
    content,
    usage: {
      inputTokens: data.usageMetadata?.promptTokenCount,
      outputTokens: data.usageMetadata?.candidatesTokenCount,
    },
  };
};

export const dispatchLlmRequest = async (
  body: ILlmServerRequestBody,
): Promise<ILlmServerNormalizedResponse> => {
  const provider: LlmProviderServerType = body.provider ?? 'openai';
  const model = (body.model ?? '').trim();
  if (!model) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Model name is required.',
    });
  }

  const apiKey = resolveApiKey(provider, body.apiKey);
  if (!apiKey) {
    throw createError({
      statusCode: 400,
      statusMessage: `Missing API key for provider "${provider}". 请在 .env 中配置或于模型设置中填写。`,
    });
  }

  const baseUrl = resolveBaseUrl(provider, body.baseUrl);
  const systemPrompt = body.systemPrompt ?? '';
  const messages = Array.isArray(body.messages) ? body.messages : [];
  const temperature = typeof body.temperature === 'number' ? body.temperature : 0.4;

  if (provider === 'anthropic') {
    return callAnthropic(baseUrl, apiKey, model, systemPrompt, messages, temperature);
  }
  if (provider === 'gemini') {
    return callGemini(baseUrl, apiKey, model, systemPrompt, messages, temperature);
  }
  return callOpenAiCompatible(baseUrl, apiKey, model, systemPrompt, messages, temperature);
};
