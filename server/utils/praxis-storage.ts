import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import { createError, getCookie, setCookie, type H3Event } from 'h3';
import { useRuntimeConfig } from '#imports';
import { normalizePraxisApiBase } from './praxis-gateway';

const OWNER_COOKIE_NAME = 'msvg_uid';
const OWNER_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;
const STORAGE_TIMEOUT_MS = 30_000;

export interface IPraxisStorageConfig {
  apiBase: string;
  fileToken: string;
  sessionSecret: string;
}

export interface IUploadedArtifactResult {
  fileId: number;
  format: string;
  name: string;
  sizeBytes: number;
  visibility: 'HIDDEN' | 'PUBLIC';
  contentPath: string;
  libraryPath: string | null;
  shareUrl: string;
  createdAt: string;
}

export const readPraxisStorageConfig = (): IPraxisStorageConfig => {
  const runtime = useRuntimeConfig() as Record<string, unknown>;
  const apiBase =
    (process.env.PRAXIS_API_BASE ?? '').trim() || String(runtime.praxisApiBase ?? '').trim();
  const fileToken =
    (process.env.PRAXIS_FILE_TOKEN ?? '').trim() || String(runtime.praxisFileToken ?? '').trim();
  const explicitSecret =
    (process.env.STUDIO_SESSION_SECRET ?? '').trim() ||
    String(runtime.studioSessionSecret ?? '').trim();
  const fallbackSeed =
    fileToken ||
    (process.env.PRAXIS_AI_TOKEN ?? '').trim() ||
    String(runtime.praxisAiToken ?? '').trim() ||
    'motionsvg-studio-local-dev-secret';
  return {
    apiBase: normalizePraxisApiBase(apiBase),
    fileToken,
    sessionSecret: explicitSecret || fallbackSeed,
  };
};

export const isPraxisStorageConfigured = (): boolean => {
  return readPraxisStorageConfig().fileToken.length > 0;
};

const signOwnerId = (ownerId: string, secret: string): string => {
  return createHmac('sha256', secret).update(ownerId).digest('hex').slice(0, 24);
};

const verifySignedCookie = (raw: string | undefined, secret: string): string | null => {
  if (!raw) {
    return null;
  }
  const dot = raw.lastIndexOf('.');
  if (dot <= 0) {
    return null;
  }
  const ownerId = raw.slice(0, dot);
  const sig = raw.slice(dot + 1);
  if (!/^guest:[a-f0-9-]{36}$/.test(ownerId) || !/^[a-f0-9]{24}$/.test(sig)) {
    return null;
  }
  const expected = signOwnerId(ownerId, secret);
  if (sig.length !== expected.length) {
    return null;
  }
  if (!timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) {
    return null;
  }
  return ownerId;
};

export const resolveStudioOwnerKey = (event: H3Event): string => {
  const { sessionSecret } = readPraxisStorageConfig();
  const existing = verifySignedCookie(getCookie(event, OWNER_COOKIE_NAME), sessionSecret);
  if (existing) {
    return existing;
  }
  const freshOwner = `guest:${randomUUID()}`;
  const signed = `${freshOwner}.${signOwnerId(freshOwner, sessionSecret)}`;
  setCookie(event, OWNER_COOKIE_NAME, signed, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: OWNER_COOKIE_MAX_AGE,
  });
  return freshOwner;
};

const asRecord = (value: unknown): Record<string, unknown> => {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return {};
};

const unwrapPraxisEnvelope = <T>(payload: unknown): T => {
  const record = asRecord(payload);
  if ('data' in record && record.data !== undefined) {
    return record.data as T;
  }
  return payload as T;
};

const readPraxisError = (payload: unknown, fallback: string): string => {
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

export const requestPraxisStorageJson = async <T>(
  path: string,
  init: RequestInit = {},
): Promise<T> => {
  const { apiBase, fileToken } = readPraxisStorageConfig();
  if (!fileToken) {
    throw createError({
      statusCode: 503,
      statusMessage: '服务端尚未配置 Praxis 文件库令牌（PRAXIS_FILE_TOKEN）。',
    });
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), STORAGE_TIMEOUT_MS);

  try {
    const headers = new Headers(init.headers);
    headers.set('Accept', 'application/json');
    headers.set('X-Vork-Publish-Token', fileToken);
    if (typeof init.body === 'string' && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }

    const response = await fetch(`${apiBase}/${path.replace(/^\/+/, '')}`, {
      ...init,
      headers,
      signal: controller.signal,
    });

    if (response.status === 204) {
      return null as T;
    }

    let payload: unknown = null;
    try {
      payload = (await response.json()) as unknown;
    } catch {
      payload = null;
    }

    if (!response.ok) {
      throw createError({
        statusCode: response.status,
        statusMessage: readPraxisError(payload, `Praxis 存储服务请求失败（HTTP ${response.status}）`),
      });
    }

    return unwrapPraxisEnvelope<T>(payload);
  } catch (err) {
    if (err && typeof err === 'object' && 'statusCode' in err) {
      throw err;
    }
    throw createError({
      statusCode: 502,
      statusMessage: `连接 Praxis 存储服务失败：${err instanceof Error ? err.message : '未知错误'}`,
    });
  } finally {
    clearTimeout(timer);
  }
};

const safePathSegment = (raw: string, fallback: string): string => {
  const cleaned = raw.replace(/[^A-Za-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '');
  return cleaned.slice(0, 64) || fallback;
};

export const uploadStudioArtifactToPraxis = async (options: {
  ownerKey: string;
  projectId: string;
  filename: string;
  format: string;
  visibility: 'HIDDEN' | 'PUBLIC';
  bytes: Uint8Array;
  mimeType: string;
}): Promise<IUploadedArtifactResult> => {
  const { apiBase, fileToken } = readPraxisStorageConfig();
  if (!fileToken) {
    throw createError({
      statusCode: 503,
      statusMessage: '服务端尚未配置 Praxis 文件库令牌（PRAXIS_FILE_TOKEN）。',
    });
  }

  const safeOwner = safePathSegment(options.ownerKey.replace(':', '-'), 'guest');
  const safeProject = safePathSegment(options.projectId, 'project');
  const safeName = safePathSegment(options.filename, `artifact.${options.format}`);
  const relativePath = `motionsvg/${safeOwner}/${safeProject}/${Date.now()}-${safeName}`;

  const form = new FormData();
  const copy = new Uint8Array(options.bytes.byteLength);
  copy.set(options.bytes);
  const blob = new Blob([copy.buffer], {
    type: options.mimeType || 'application/octet-stream',
  });
  form.set('file', blob, safeName);
  form.set('name', options.filename);
  form.set('folder', 'motionsvg');
  form.set('relativePath', relativePath);
  form.set('visibility', options.visibility);

  const uploaded = await requestPraxisStorageJson<Record<string, unknown>>('admin/files', {
    method: 'POST',
    body: form,
  });

  const fileId = Number(uploaded.id);
  const contentPath =
    typeof uploaded.contentPath === 'string' && uploaded.contentPath
      ? uploaded.contentPath
      : `/api/v1/files/${fileId}/content`;
  const libraryPath = typeof uploaded.libraryPath === 'string' ? uploaded.libraryPath : null;
  const origin = new URL(apiBase).origin;
  const shareUrl = `${origin}${libraryPath || contentPath}`;

  return {
    fileId,
    format: options.format,
    name: typeof uploaded.name === 'string' ? uploaded.name : options.filename,
    sizeBytes: Number(uploaded.sizeBytes ?? options.bytes.byteLength),
    visibility: uploaded.visibility === 'PUBLIC' ? 'PUBLIC' : 'HIDDEN',
    contentPath,
    libraryPath,
    shareUrl,
    createdAt:
      typeof uploaded.createdAt === 'string' ? uploaded.createdAt : new Date().toISOString(),
  };
};
