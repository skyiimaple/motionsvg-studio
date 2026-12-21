import { createError, getRequestHeader, getRequestIP, readRawBody, type H3Event } from 'h3';
import type { ILlmServerMessage, ILlmServerRequestBody } from './llm-provider';
import type { LlmProviderServerType } from './llm-target';

export const LLM_MAX_BODY_BYTES = 256 * 1024;
export const LLM_GENERATE_RATE_LIMIT = 30;
export const LLM_TEST_RATE_LIMIT = 10;
export const LLM_RATE_WINDOW_MS = 60_000;

const ALLOWED_PROVIDERS = new Set<LlmProviderServerType>([
  'openai',
  'anthropic',
  'gemini',
  'custom',
]);
const rateBuckets = new Map<string, number[]>();

const pruneRateBuckets = (now: number): void => {
  if (rateBuckets.size < 500) {
    return;
  }
  for (const [key, hits] of rateBuckets) {
    const fresh = hits.filter((stamp) => now - stamp < LLM_RATE_WINDOW_MS);
    if (fresh.length === 0) {
      rateBuckets.delete(key);
    } else {
      rateBuckets.set(key, fresh);
    }
  }
};

export const assertLlmRateLimit = (event: H3Event, bucket: string, limit: number): void => {
  const ip = getRequestIP(event, { xForwardedFor: true }) || 'unknown';
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  pruneRateBuckets(now);
  const hits = (rateBuckets.get(key) ?? []).filter((stamp) => now - stamp < LLM_RATE_WINDOW_MS);
  if (hits.length >= limit) {
    throw createError({
      statusCode: 429,
      statusMessage: '请求过于频繁，请稍后再试。',
    });
  }
  hits.push(now);
  rateBuckets.set(key, hits);
};

export const readLimitedLlmBody = async (event: H3Event): Promise<ILlmServerRequestBody> => {
  const contentLengthHeader = getRequestHeader(event, 'content-length');
  const contentLength = contentLengthHeader ? Number(contentLengthHeader) : Number.NaN;
  if (Number.isFinite(contentLength) && contentLength > LLM_MAX_BODY_BYTES) {
    throw createError({
      statusCode: 413,
      statusMessage: '请求体过大。',
    });
  }

  const raw = await readRawBody(event, 'utf8');
  if (!raw) {
    return {};
  }
  if (Buffer.byteLength(raw, 'utf8') > LLM_MAX_BODY_BYTES) {
    throw createError({
      statusCode: 413,
      statusMessage: '请求体过大。',
    });
  }

  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('invalid');
    }
    return parsed as ILlmServerRequestBody;
  } catch {
    throw createError({
      statusCode: 400,
      statusMessage: '请求体不是有效的 JSON。',
    });
  }
};

const assertBoundedString = (value: unknown, field: string, maxLength: number): string => {
  if (value == null) {
    return '';
  }
  if (typeof value !== 'string') {
    throw createError({
      statusCode: 400,
      statusMessage: `${field} must be a string.`,
    });
  }
  if (value.length > maxLength) {
    throw createError({
      statusCode: 400,
      statusMessage: `${field} is too long.`,
    });
  }
  return value;
};

export const sanitizeLlmRequestBody = (body: ILlmServerRequestBody): ILlmServerRequestBody => {
  const provider = body.provider ?? 'openai';
  if (!ALLOWED_PROVIDERS.has(provider)) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Unsupported LLM provider.',
    });
  }

  const messages = Array.isArray(body.messages) ? body.messages : [];
  if (messages.length > 24) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Too many chat messages.',
    });
  }

  const sanitizedMessages: ILlmServerMessage[] = messages.map((item, index) => {
    if (!item || (item.role !== 'user' && item.role !== 'assistant')) {
      throw createError({
        statusCode: 400,
        statusMessage: `messages[${index}] is invalid.`,
      });
    }
    return {
      role: item.role,
      content: assertBoundedString(item.content, `messages[${index}].content`, 32_000),
    };
  });

  const temperature =
    typeof body.temperature === 'number' && Number.isFinite(body.temperature)
      ? Math.min(2, Math.max(0, body.temperature))
      : undefined;

  return {
    provider,
    model: assertBoundedString(body.model, 'model', 128),
    baseUrl: assertBoundedString(body.baseUrl, 'baseUrl', 2048),
    apiKey: assertBoundedString(body.apiKey, 'apiKey', 512),
    systemPrompt: assertBoundedString(body.systemPrompt, 'systemPrompt', 32_000),
    messages: sanitizedMessages,
    temperature,
  };
};
