import { createError } from 'h3';
import { useRuntimeConfig } from '#imports';
import { postSafeLlmJson } from './llm-safe-fetch';
import {
  resolveLlmTarget,
  type ILlmRuntimeSecrets,
  type LlmProviderServerType,
} from './llm-target';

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

const readRuntimeSecrets = (): ILlmRuntimeSecrets => {
  const config = useRuntimeConfig();
  return {
    openaiApiKey: String(config.openaiApiKey ?? ''),
    openaiBaseUrl: String(config.openaiBaseUrl ?? ''),
    anthropicApiKey: String(config.anthropicApiKey ?? ''),
    anthropicBaseUrl: String(config.anthropicBaseUrl ?? ''),
    geminiApiKey: String(config.geminiApiKey ?? ''),
    geminiBaseUrl: String(config.geminiBaseUrl ?? ''),
  };
};

export const getConfiguredProviders = (): IConfiguredProvidersStatus => {
  const secrets = readRuntimeSecrets();
  return {
    openai: Boolean(secrets.openaiApiKey.trim()),
    anthropic: Boolean(secrets.anthropicApiKey.trim()),
    gemini: Boolean(secrets.geminiApiKey.trim()),
  };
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
      statusMessage: readErrorMessage(data, `OpenAI API error (${response.status})`),
    });
  }

  const choices = Array.isArray(data.choices) ? data.choices : [];
  const firstChoice = asRecord(choices[0]);
  const message = asRecord(firstChoice.message);
  const content = typeof message.content === 'string' ? message.content : '';
  if (!content) {
    throw createError({
      statusCode: 502,
      statusMessage: 'OpenAI API returned empty content.',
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
      max_tokens: 4096,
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
