export const MAX_SCENE_SVG_BYTES = 1024 * 1024;
export const MAX_STUDIO_UPLOAD_BYTES = 5 * 1024 * 1024;

const checkScenesArray = (scenes: unknown, prefix: string): string | null => {
  if (!Array.isArray(scenes)) {
    return null;
  }
  for (let i = 0; i < scenes.length; i += 1) {
    const item = scenes[i];
    if (item && typeof item === 'object' && 'svgMarkup' in item) {
      const svgMarkup = (item as { svgMarkup?: unknown }).svgMarkup;
      if (
        typeof svgMarkup === 'string' &&
        Buffer.byteLength(svgMarkup, 'utf8') > MAX_SCENE_SVG_BYTES
      ) {
        return `${prefix}第 ${i + 1} 幕 SVG 超过 1 MB 限制。`;
      }
    }
  }
  return null;
};

export const findOversizedSceneSvgError = (payload: Record<string, unknown>): string | null => {
  const directErr = checkScenesArray(payload.scenes, '');
  if (directErr) {
    return directErr;
  }
  for (const key of ['chatHistory', 'messages'] as const) {
    const list = payload[key];
    if (!Array.isArray(list)) {
      continue;
    }
    for (let i = 0; i < list.length; i += 1) {
      const msg = list[i];
      if (msg && typeof msg === 'object' && 'snapshotScenes' in msg) {
        const snapErr = checkScenesArray(
          (msg as { snapshotScenes?: unknown }).snapshotScenes,
          `历史快照（第 ${i + 1} 条消息）`,
        );
        if (snapErr) {
          return snapErr;
        }
      }
    }
  }
  return null;
};

export const safePathSegment = (raw: string, fallback: string, maxLen = 64): string => {
  const cleaned = raw.replace(/[^A-Za-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '');
  return cleaned.slice(0, maxLen) || fallback;
};

export const safeArtifactFilename = (raw: string, format: string): string => {
  const safeFormat =
    format
      .trim()
      .toLowerCase()
      .replace(/^\.+/, '')
      .replace(/[^a-z0-9]+/g, '') || 'bin';

  const leaf = (raw.split(/[/\\]/).pop() ?? '').trim();
  const dotIdx = leaf.lastIndexOf('.');
  const rawBase = dotIdx > 0 ? leaf.slice(0, dotIdx) : leaf;
  const cleanedBase = rawBase
    .replace(/[^A-Za-z0-9_-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^[-_]+|[-_]+$/g, '')
    .slice(0, 48)
    .replace(/[-_]+$/g, '');

  return `${cleanedBase || 'artifact'}.${safeFormat}`;
};

export const normalizeAssetsBaseUrl = (raw?: string): string => {
  const trimmed = (raw ?? '').trim().replace(/\/+$/, '');
  if (!trimmed) {
    return '';
  }
  return trimmed.replace(/\/api$/i, '').replace(/\/+$/, '');
};

const ASSET_IMAGE_FORMATS = new Set(['gif', 'png', 'jpg', 'jpeg', 'webp']);

export const buildMotionsvgAssetKey = (options: {
  ownerKey: string;
  projectId: string;
  filename: string;
  format: string;
  timestamp?: number;
}): string => {
  const normalizedFormat = options.format.trim().toLowerCase().replace(/^\.+/, '');
  const prefix =
    normalizedFormat === 'svg'
      ? 'svg'
      : ASSET_IMAGE_FORMATS.has(normalizedFormat)
        ? 'img'
        : 'library';
  const safeOwner = safePathSegment(options.ownerKey.replace(':', '-'), 'guest');
  const safeProject = safePathSegment(options.projectId, 'project');
  const safeName = safeArtifactFilename(options.filename, normalizedFormat || 'bin');
  const stamp = options.timestamp ?? Date.now();
  return `${prefix}/motionsvg/${safeOwner}/${safeProject}/${stamp}-${safeName}`;
};

export const mapAssetsUploadResponse = (
  payload: Record<string, unknown>,
  options: {
    assetsBaseUrl: string;
    fallbackFilename: string;
    format: string;
    fallbackSizeBytes: number;
    key: string;
  },
): {
  fileId: number;
  format: string;
  name: string;
  sizeBytes: number;
  visibility: 'HIDDEN' | 'PUBLIC';
  contentPath: string;
  libraryPath: string | null;
  shareUrl: string;
  createdAt: string;
} => {
  const key =
    typeof payload.key === 'string' && payload.key.trim()
      ? payload.key.trim().replace(/^\/+/, '')
      : options.key.replace(/^\/+/, '');
  const visibility: 'HIDDEN' | 'PUBLIC' = payload.visibility === 'private' ? 'HIDDEN' : 'PUBLIC';
  const libraryPath = visibility === 'PUBLIC' ? `/${key}` : null;
  const contentPath = visibility === 'PUBLIC' ? `/${key}` : `/api/private/${key}`;
  const rawUrl = typeof payload.url === 'string' ? payload.url.trim() : '';
  const base = normalizeAssetsBaseUrl(options.assetsBaseUrl);
  const shareUrl = /^https?:\/\//i.test(rawUrl)
    ? rawUrl
    : base
      ? `${base}${contentPath}`
      : contentPath;

  return {
    fileId: Number(payload.id ?? 0),
    format: options.format,
    name:
      typeof payload.originalName === 'string' && payload.originalName.trim()
        ? payload.originalName.trim()
        : options.fallbackFilename,
    sizeBytes: Number(payload.sizeBytes ?? options.fallbackSizeBytes),
    visibility,
    contentPath,
    libraryPath,
    shareUrl,
    createdAt:
      typeof payload.createdAt === 'string' && payload.createdAt.trim()
        ? payload.createdAt
        : new Date().toISOString(),
  };
};
