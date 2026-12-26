import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { createError } from 'h3';
import { useRuntimeConfig } from '#imports';
import { postSafeLlmJson } from './llm-safe-fetch';
import {
  BUILTIN_PROVIDERS,
  DEFAULT_PROVIDER_BASE_URLS,
  resolveLlmTarget,
  type BuiltinLlmProviderServerType,
  type ILlmRuntimeSecrets,
  type LlmProviderServerType,
} from './llm-target';
import {
  fetchPraxisFreeCatalog,
  invokePraxisFreeModel,
  PRAXIS_FREE_PROVIDER_ID,
  PraxisGatewayError,
  type IPraxisFreeStatus,
  type IPraxisGatewayConfig,
} from './praxis-gateway';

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
}

const PROVIDER_ENV_MAP: Record<BuiltinLlmProviderServerType, IProviderEnvSpec> = {
  openai: {
    apiKeyEnv: 'OPENAI_API_KEY',
    baseUrlEnv: 'OPENAI_BASE_URL',
    configKey: 'openaiApiKey',
    configBaseUrlKey: 'openaiBaseUrl',
  },
  anthropic: {
    apiKeyEnv: 'ANTHROPIC_API_KEY',
    baseUrlEnv: 'ANTHROPIC_BASE_URL',
    configKey: 'anthropicApiKey',
    configBaseUrlKey: 'anthropicBaseUrl',
  },
  gemini: {
    apiKeyEnv: 'GEMINI_API_KEY',
    baseUrlEnv: 'GEMINI_BASE_URL',
    configKey: 'geminiApiKey',
    configBaseUrlKey: 'geminiBaseUrl',
  },
  kimi: {
    apiKeyEnv: 'KIMI_API_KEY',
    baseUrlEnv: 'KIMI_BASE_URL',
    configKey: 'kimiApiKey',
    configBaseUrlKey: 'kimiBaseUrl',
  },
  glm: {
    apiKeyEnv: 'GLM_API_KEY',
    baseUrlEnv: 'GLM_BASE_URL',
    configKey: 'glmApiKey',
    configBaseUrlKey: 'glmBaseUrl',
  },
  deepseek: {
    apiKeyEnv: 'DEEPSEEK_API_KEY',
    baseUrlEnv: 'DEEPSEEK_BASE_URL',
    configKey: 'deepseekApiKey',
    configBaseUrlKey: 'deepseekBaseUrl',
  },
  qwen: {
    apiKeyEnv: 'QWEN_API_KEY',
    baseUrlEnv: 'QWEN_BASE_URL',
    configKey: 'qwenApiKey',
    configBaseUrlKey: 'qwenBaseUrl',
  },
};

let cachedDotEnv: { mtimeMs: number | null; values: Record<string, string> } = {
  mtimeMs: null,
  values: {},
};

const parseDotEnvFile = (): Record<string, string> => {
  const envPath = join(process.cwd(), '.env');
  if (!existsSync(envPath)) {
    cachedDotEnv = { mtimeMs: null, values: {} };
    return {};
  }
  try {
    const mtimeMs = statSync(envPath).mtimeMs;
    if (cachedDotEnv.mtimeMs === mtimeMs) {
      return cachedDotEnv.values;
    }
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
    cachedDotEnv = { mtimeMs, values: result };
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

const readRuntimeSecrets = (): ILlmRuntimeSecrets => {
  const secrets = {} as ILlmRuntimeSecrets;
  for (const provider of BUILTIN_PROVIDERS) {
    const spec = PROVIDER_ENV_MAP[provider];
    secrets[provider] = {
      apiKey: readServerEnvValue(spec.apiKeyEnv, spec.configKey),
      baseUrl: readServerEnvValue(spec.baseUrlEnv, spec.configBaseUrlKey),
      defaultBaseUrl: DEFAULT_PROVIDER_BASE_URLS[provider],
    };
  }
  return secrets;
};

export const readPraxisGatewayConfig = (): IPraxisGatewayConfig => {
  return {
    apiBase: readServerEnvValue('PRAXIS_API_BASE', 'praxisApiBase'),
    token: readServerEnvValue('PRAXIS_AI_TOKEN', 'praxisAiToken'),
    freePlatform: readServerEnvValue('PRAXIS_FREE_PLATFORM', 'praxisFreePlatform'),
    freeModel: readServerEnvValue('PRAXIS_FREE_MODEL', 'praxisFreeModel'),
  };
};

export const getPraxisFreeStatus = async (): Promise<IPraxisFreeStatus> => {
  return fetchPraxisFreeCatalog(readPraxisGatewayConfig());
};

export const getConfiguredProviders = (): IConfiguredProvidersStatus => {
  const secrets = readRuntimeSecrets();
  const entries = BUILTIN_PROVIDERS.map((provider) => {
    return [provider, Boolean(secrets[provider].apiKey.trim())] as const;
  });
  return Object.fromEntries(entries) as IConfiguredProvidersStatus;
};

const asRecord = (value: unknown): Record<string, unknown> => {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return {};
};

const readErrorMessage = (data: unknown, fallback: string): string => {
  const record = asRecord(data);
  const error = asRecord(record.error);
  return typeof error.message === 'string' && error.message.trim() ? error.message : fallback;
};

const callOpenAiCompatible = async (
  baseUrl: string,
  apiKey: string,
  model: string,
  systemPrompt: string,
  messages: ILlmServerMessage[],
  temperature: number,
  clientSuppliedUrl: boolean,
): Promise<ILlmServerNormalizedResponse> => {
  const endpoint = baseUrl.endsWith('/chat/completions') ? baseUrl : `${baseUrl}/chat/completions`;
  const payloadMessages = [
    ...(systemPrompt ? [{ role: 'system', content: systemPrompt }] : []),
    ...messages.map((item) => ({ role: item.role, content: item.content })),
  ];

  const response = await postSafeLlmJson(
    endpoint,
    {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    {
      model,
      messages: payloadMessages,
      temperature,
    },
    clientSuppliedUrl,
  );

  const data = asRecord(response.data);
  if (response.status < 200 || response.status >= 300) {
    throw createError({
      statusCode: response.status,
      statusMessage: readErrorMessage(data, `OpenAI-compatible API error (${response.status})`),
    });
  }

  const choices = Array.isArray(data.choices) ? data.choices : [];
  const firstChoice = asRecord(choices[0]);
  const message = asRecord(firstChoice.message);
  const content = typeof message.content === 'string' ? message.content : '';
  if (!content) {
    throw createError({
      statusCode: 502,
      statusMessage: 'Model API returned empty content.',
    });
  }

  const usage = asRecord(data.usage);
  return {
    content,
    usage: {
      inputTokens: typeof usage.prompt_tokens === 'number' ? usage.prompt_tokens : undefined,
      outputTokens:
        typeof usage.completion_tokens === 'number' ? usage.completion_tokens : undefined,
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
  clientSuppliedUrl: boolean,
): Promise<ILlmServerNormalizedResponse> => {
  const endpoint = baseUrl.endsWith('/v1/messages') ? baseUrl : `${baseUrl}/v1/messages`;

  const response = await postSafeLlmJson(
    endpoint,
    {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    {
      model,
      max_tokens: 8192,
      temperature,
      system: systemPrompt,
      messages: messages.map((item) => ({ role: item.role, content: item.content })),
    },
    clientSuppliedUrl,
  );

  const data = asRecord(response.data);
  if (response.status < 200 || response.status >= 300) {
    throw createError({
      statusCode: response.status,
      statusMessage: readErrorMessage(data, `Anthropic API error (${response.status})`),
    });
  }

  const blocks = Array.isArray(data.content) ? data.content : [];
  const content = blocks
    .map((block) => asRecord(block))
    .filter((block) => block.type === 'text' && typeof block.text === 'string')
    .map((block) => String(block.text ?? ''))
    .join('\n')
    .trim();

  if (!content) {
    throw createError({
      statusCode: 502,
      statusMessage: 'Anthropic API returned empty content.',
    });
  }

  const usage = asRecord(data.usage);
  return {
    content,
    usage: {
      inputTokens: typeof usage.input_tokens === 'number' ? usage.input_tokens : undefined,
      outputTokens: typeof usage.output_tokens === 'number' ? usage.output_tokens : undefined,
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
  clientSuppliedUrl: boolean,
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

  const response = await postSafeLlmJson(
    endpoint,
    {
      'Content-Type': 'application/json',
    },
    body,
    clientSuppliedUrl,
  );

  const data = asRecord(response.data);
  if (response.status < 200 || response.status >= 300) {
    throw createError({
      statusCode: response.status,
      statusMessage: readErrorMessage(data, `Gemini API error (${response.status})`),
    });
  }

  const candidates = Array.isArray(data.candidates) ? data.candidates : [];
  const firstCandidate = asRecord(candidates[0]);
  const candidateContent = asRecord(firstCandidate.content);
  const parts = Array.isArray(candidateContent.parts) ? candidateContent.parts : [];
  const content = parts
    .map((part) => asRecord(part).text)
    .filter((text): text is string => typeof text === 'string')
    .join('\n')
    .trim();

  if (!content) {
    throw createError({
      statusCode: 502,
      statusMessage: 'Gemini API returned empty content.',
    });
  }

  const usage = asRecord(data.usageMetadata);
  return {
    content,
    usage: {
      inputTokens: typeof usage.promptTokenCount === 'number' ? usage.promptTokenCount : undefined,
      outputTokens:
        typeof usage.candidatesTokenCount === 'number' ? usage.candidatesTokenCount : undefined,
    },
  };
};

export const dispatchLlmRequest = async (
  body: ILlmServerRequestBody,
): Promise<ILlmServerNormalizedResponse> => {
  const provider: LlmProviderServerType = body.provider ?? 'openai';
  if (provider === PRAXIS_FREE_PROVIDER_ID) {
    try {
      return await invokePraxisFreeModel(readPraxisGatewayConfig(), body);
    } catch (error) {
      if (error instanceof PraxisGatewayError) {
        throw createError({
          statusCode: error.statusCode,
          statusMessage: error.statusMessage,
        });
      }
      throw error;
    }
  }
  const model = (body.model ?? '').trim();
  if (!model) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Model name is required.',
    });
  }

  let target;
  try {
    target = resolveLlmTarget(provider, body.apiKey, body.baseUrl, readRuntimeSecrets());
  } catch (error) {
    throw createError({
      statusCode: 400,
      statusMessage: error instanceof Error ? error.message : 'Invalid LLM credentials.',
    });
  }

  const systemPrompt = body.systemPrompt ?? '';
  const messages = Array.isArray(body.messages) ? body.messages : [];
  const temperature = typeof body.temperature === 'number' ? body.temperature : 0.4;

  if (provider === 'anthropic') {
    return callAnthropic(
      target.baseUrl,
      target.apiKey,
      model,
      systemPrompt,
      messages,
      temperature,
      target.clientSuppliedUrl,
    );
  }
  if (provider === 'gemini') {
    return callGemini(
      target.baseUrl,
      target.apiKey,
      model,
      systemPrompt,
      messages,
      temperature,
      target.clientSuppliedUrl,
    );
  }
  return callOpenAiCompatible(
    target.baseUrl,
    target.apiKey,
    model,
    systemPrompt,
    messages,
    temperature,
    target.clientSuppliedUrl,
  );
};
