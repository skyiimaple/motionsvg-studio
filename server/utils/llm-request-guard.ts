import { createError, getRequestHeader, getRequestIP, readRawBody, type H3Event } from 'h3';
import { readServerEnvValue } from './env-config';
import type { ILlmServerMessage, ILlmServerRequestBody } from './llm-provider';
import {
  checkVorkFreeIpQuota,
  checkVorkFreeOrigin,
  parseAllowedOriginsEnv,
} from './vork-free-guard';

export const LLM_MAX_BODY_BYTES = 512 * 1024;
export const LLM_GENERATE_RATE_LIMIT = 30;
export const LLM_TEST_RATE_LIMIT = 10;
export const LLM_RATE_WINDOW_MS = 60_000;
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

const resolveClientIp = (event: H3Event): string => {
  const realIp = getRequestHeader(event, 'x-real-ip')?.trim();
  return realIp || getRequestIP(event, { xForwardedFor: false }) || 'unknown';
};

const parsePositiveIntEnv = (name: string): number | undefined => {
  const raw = Number(readServerEnvValue(name));
  return Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : undefined;
};

export const assertStudioOrigin = (event: H3Event): void => {
  const origin = getRequestHeader(event, 'origin');
  const referer = getRequestHeader(event, 'referer');
  const allowedOrigins = parseAllowedOriginsEnv(
    readServerEnvValue('VORK_SERVER_FREE_ALLOWED_ORIGINS'),
  );
  const allowLocalhost = process.env.NODE_ENV !== 'production';

  const originCheck = checkVorkFreeOrigin(origin, referer, {
    allowedOrigins,
    allowLocalhost,
  });
  if (!originCheck.ok) {
    throw createError({
      statusCode: originCheck.statusCode ?? 403,
      statusMessage: originCheck.message ?? '来源未被授权。',
    });
  }
};

export const assertVorkFreeGuard = (event: H3Event, bucket: 'generate' | 'test'): void => {
  assertStudioOrigin(event);

  const quotaCheck = checkVorkFreeIpQuota(resolveClientIp(event), bucket, {
    rpmLimit: parsePositiveIntEnv('VORK_SERVER_FREE_IP_RPM'),
    dailyLimit: parsePositiveIntEnv('VORK_SERVER_FREE_IP_DAILY_LIMIT'),
  });
  if (!quotaCheck.ok) {
    throw createError({
      statusCode: quotaCheck.statusCode ?? 429,
      statusMessage: quotaCheck.message ?? '免费通道请求过于频繁，请稍后再试。',
    });
  }
};

export const readLimitedJsonBody = async (
  event: H3Event,
  maxBytes: number,
): Promise<Record<string, unknown>> => {
  const contentLengthHeader = getRequestHeader(event, 'content-length');
  const contentLength = contentLengthHeader ? Number(contentLengthHeader) : Number.NaN;
  if (Number.isFinite(contentLength) && contentLength > maxBytes) {
    throw createError({
      statusCode: 413,
      statusMessage: '请求体过大。',
    });
  }

  const raw = await readRawBody(event, 'utf8');
  if (!raw) {
    return {};
  }
  if (Buffer.byteLength(raw, 'utf8') > maxBytes) {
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
    return parsed as Record<string, unknown>;
  } catch {
    throw createError({
      statusCode: 400,
      statusMessage: '请求体不是有效的 JSON。',
    });
  }
};

export const assertLlmRateLimit = (event: H3Event, bucket: string, limit: number): void => {
  const ip = resolveClientIp(event);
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
  const provider =
    assertBoundedString(body.provider ?? 'openai', 'provider', 64).trim() || 'openai';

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
      content: assertBoundedString(item.content, `messages[${index}].content`, 120_000),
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
