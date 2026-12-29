import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import { createError, getCookie, setCookie, type H3Event } from 'h3';
import { readServerEnvValue } from './env-config';
import { normalizeVorkApiBase } from './vork-gateway';
import {
  buildMotionsvgAssetKey,
  mapAssetsUploadResponse,
  normalizeAssetsBaseUrl,
  safeArtifactFilename,
  safePathSegment,
} from './vork-storage-helpers';

export {
  buildMotionsvgAssetKey,
  mapAssetsUploadResponse,
  normalizeAssetsBaseUrl,
  safeArtifactFilename,
  safePathSegment,
};

const OWNER_COOKIE_NAME = 'msvg_uid';
const OWNER_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;
const STORAGE_TIMEOUT_MS = 30_000;

export interface IVorkStorageConfig {
  apiBase: string;
  fileToken: string;
  assetsBaseUrl: string;
  assetsToken: string;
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

export const readVorkStorageConfig = (): IVorkStorageConfig => {
  const apiBase = readServerEnvValue('VORK_SERVER_API_BASE', 'vorkServerApiBase');
  const fileToken = readServerEnvValue('VORK_SERVER_FILE_TOKEN', 'vorkServerFileToken');
  const assetsBaseUrl = normalizeAssetsBaseUrl(
    readServerEnvValue('VORK_ASSETS_BASE_URL', 'vorkAssetsBaseUrl'),
  );
  const assetsToken = readServerEnvValue('VORK_ASSETS_TOKEN', 'vorkAssetsToken');
  const explicitSecret = readServerEnvValue('STUDIO_SESSION_SECRET', 'studioSessionSecret');
  const fallbackSeed =
    fileToken ||
    assetsToken ||
    readServerEnvValue('VORK_SERVER_AI_TOKEN', 'vorkServerAiToken') ||
    'motionsvg-studio-local-dev-secret';
  return {
    apiBase: normalizeVorkApiBase(apiBase),
    fileToken,
    assetsBaseUrl,
    assetsToken,
    sessionSecret: explicitSecret || fallbackSeed,
  };
};

export const isVorkStorageConfigured = (): boolean => {
  return readVorkStorageConfig().fileToken.length > 0;
};

export const isVorkAssetsConfigured = (): boolean => {
  const { assetsBaseUrl, assetsToken } = readVorkStorageConfig();
  return assetsBaseUrl.length > 0 && assetsToken.length > 0;
};

export const isStudioArtifactsConfigured = (): boolean => {
  return isVorkAssetsConfigured() || isVorkStorageConfigured();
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
  const { sessionSecret } = readVorkStorageConfig();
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

const unwrapVorkEnvelope = <T>(payload: unknown): T => {
  const record = asRecord(payload);
  if ('data' in record && record.data !== undefined) {
    return record.data as T;
  }
  return payload as T;
};

const readVorkError = (payload: unknown, fallback: string): string => {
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

export const requestVorkStorageJson = async <T>(
  path: string,
  init: RequestInit = {},
): Promise<T> => {
  const { apiBase, fileToken } = readVorkStorageConfig();
  if (!fileToken) {
    throw createError({
      statusCode: 503,
      statusMessage: '服务端尚未配置 Vork 文件库令牌（VORK_SERVER_FILE_TOKEN）。',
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
        statusMessage: readVorkError(payload, `Vork 存储服务请求失败（HTTP ${response.status}）`),
      });
    }

    return unwrapVorkEnvelope<T>(payload);
  } catch (err) {
    if (err && typeof err === 'object' && 'statusCode' in err) {
      throw err;
    }
    throw createError({
      statusCode: 502,
      statusMessage: `连接 Vork 存储服务失败：${err instanceof Error ? err.message : '未知错误'}`,
    });
  } finally {
    clearTimeout(timer);
  }
};

export const uploadStudioArtifactToAssets = async (options: {
  ownerKey: string;
  projectId: string;
  filename: string;
  format: string;
  visibility: 'HIDDEN' | 'PUBLIC';
  bytes: Uint8Array;
  mimeType: string;
}): Promise<IUploadedArtifactResult> => {
  const { assetsBaseUrl, assetsToken } = readVorkStorageConfig();
  if (!assetsBaseUrl || !assetsToken) {
    throw createError({
      statusCode: 503,
      statusMessage:
        '服务端尚未配置 vork-assets 图床服务（VORK_ASSETS_BASE_URL / VORK_ASSETS_TOKEN）。',
    });
  }

  const safeName = safeArtifactFilename(options.filename, options.format);
  const key = buildMotionsvgAssetKey({
    ownerKey: options.ownerKey,
    projectId: options.projectId,
    filename: options.filename,
    format: options.format,
  });

  const form = new FormData();
  const copy = new Uint8Array(options.bytes.byteLength);
  copy.set(options.bytes);
  const blob = new Blob([copy.buffer], {
    type: options.mimeType || 'application/octet-stream',
  });
  form.set('file', blob, safeName);
  form.set('key', key);
  form.set('visibility', options.visibility === 'HIDDEN' ? 'private' : 'public');
  form.set('bizType', 'motionsvg_artifact');
  form.set('bizId', safePathSegment(options.projectId, 'project', 120));
  form.set('uploadedBy', safePathSegment(options.ownerKey.replace(':', '-'), 'guest', 120));

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), STORAGE_TIMEOUT_MS);

  try {
    const response = await fetch(`${assetsBaseUrl}/api/upload`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'X-Vork-Assets-Token': assetsToken,
      },
      body: form,
      signal: controller.signal,
    });

    let payload: unknown = null;
    try {
      payload = (await response.json()) as unknown;
    } catch {
      payload = null;
    }

    if (!response.ok) {
      throw createError({
        statusCode: response.status,
        statusMessage: readVorkError(payload, `vork-assets 上传失败（HTTP ${response.status}）`),
      });
    }

    return mapAssetsUploadResponse(asRecord(payload), {
      assetsBaseUrl,
      fallbackFilename: options.filename,
      format: options.format,
      fallbackSizeBytes: options.bytes.byteLength,
      key,
    });
  } catch (err) {
    if (err && typeof err === 'object' && 'statusCode' in err) {
      throw err;
    }
    throw createError({
      statusCode: 502,
      statusMessage: `连接 vork-assets 服务失败：${err instanceof Error ? err.message : '未知错误'}`,
    });
  } finally {
    clearTimeout(timer);
  }
};

export const uploadStudioArtifactToVork = async (options: {
  ownerKey: string;
  projectId: string;
  filename: string;
  format: string;
  visibility: 'HIDDEN' | 'PUBLIC';
  bytes: Uint8Array;
  mimeType: string;
}): Promise<IUploadedArtifactResult> => {
  if (isVorkAssetsConfigured()) {
    return uploadStudioArtifactToAssets(options);
  }

  const { apiBase, fileToken } = readVorkStorageConfig();
  if (!fileToken) {
    throw createError({
      statusCode: 503,
      statusMessage:
        '服务端尚未配置云端产物存储（请配置 VORK_ASSETS_TOKEN 或 VORK_SERVER_FILE_TOKEN）。',
    });
  }

  const safeOwner = safePathSegment(options.ownerKey.replace(':', '-'), 'guest');
  const safeProject = safePathSegment(options.projectId, 'project');
  const safeName = safeArtifactFilename(options.filename, options.format);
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

  const uploaded = await requestVorkStorageJson<Record<string, unknown>>('admin/files', {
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
