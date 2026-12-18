import { createError } from 'h3';
import { useRuntimeConfig } from '#imports';

export type LlmProviderServerType = 'openai' | 'anthropic' | 'gemini' | 'custom';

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

export interface IConfiguredProvidersStatus {
  openai: boolean;
  anthropic: boolean;
  gemini: boolean;
}

const DEFAULT_OPENAI_BASE = 'https://api.openai.com/v1';
const DEFAULT_ANTHROPIC_BASE = 'https://api.anthropic.com';
const DEFAULT_GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta';

export const getConfiguredProviders = (): IConfiguredProvidersStatus => {
  const config = useRuntimeConfig();
  return {
    openai: Boolean(String(config.openaiApiKey ?? '').trim()),
    anthropic: Boolean(String(config.anthropicApiKey ?? '').trim()),
    gemini: Boolean(String(config.geminiApiKey ?? '').trim()),
  };
};

const resolveApiKey = (provider: LlmProviderServerType, clientKey?: string): string => {
  const trimmed = (clientKey ?? '').trim();
  if (trimmed) {
    return trimmed;
  }
  const config = useRuntimeConfig();
  if (provider === 'openai' || provider === 'custom') {
    return String(config.openaiApiKey ?? '').trim();
  }
  if (provider === 'anthropic') {
    return String(config.anthropicApiKey ?? '').trim();
  }
  if (provider === 'gemini') {
    return String(config.geminiApiKey ?? '').trim();
  }
  return '';
};

const resolveBaseUrl = (provider: LlmProviderServerType, customBase?: string): string => {
  const cleaned = (customBase ?? '').trim().replace(/\/+$/, '');
  if (cleaned) {
    return cleaned;
  }
  const config = useRuntimeConfig();
  if (provider === 'openai' || provider === 'custom') {
    return String(config.openaiBaseUrl || DEFAULT_OPENAI_BASE).replace(/\/+$/, '');
  }
  if (provider === 'anthropic') {
    return String(config.anthropicBaseUrl || DEFAULT_ANTHROPIC_BASE).replace(/\/+$/, '');
  }
  return String(config.geminiBaseUrl || DEFAULT_GEMINI_BASE).replace(/\/+$/, '');
};

const callOpenAiCompatible = async (
  baseUrl: string,
  apiKey: string,
  model: string,
  systemPrompt: string,
  messages: ILlmServerMessage[],
  temperature: number,
): Promise<ILlmServerNormalizedResponse> => {
  const endpoint = baseUrl.endsWith('/chat/completions')
    ? baseUrl
    : `${baseUrl}/chat/completions`;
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
      statusMessage: data.error?.message || `OpenAI API error (${response.status})`,
    });
  }

  const content = data.choices?.[0]?.message?.content ?? '';
  if (!content) {
    throw createError({
      statusCode: 502,
      statusMessage: 'OpenAI API returned empty content.',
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
      statusMessage: `Missing API key for provider "${provider}".`,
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
