import { createError, defineEventHandler, readMultipartFormData } from 'h3';
import { assertLlmRateLimit, assertStudioOrigin } from '../../utils/llm-request-guard';
import { resolveStudioOwnerKey, uploadStudioArtifactToVork } from '../../utils/vork-storage';
import { MAX_SCENE_SVG_BYTES, MAX_STUDIO_UPLOAD_BYTES } from '../../utils/vork-storage-helpers';

const ALLOWED_FORMATS = new Set(['svg', 'html', 'vue', 'gif', 'webm', 'mp4']);

export default defineEventHandler(async (event) => {
  assertStudioOrigin(event);
  assertLlmRateLimit(event, 'artifact-upload', 20);
  const parts = await readMultipartFormData(event);
  if (!parts || parts.length === 0) {
    throw createError({ statusCode: 400, statusMessage: '请提供要上传的产物文件。' });
  }

  const filePart = parts.find((part) => part.name === 'file');
  if (!filePart || !filePart.data || filePart.data.byteLength === 0) {
    throw createError({ statusCode: 400, statusMessage: '上传文件为空。' });
  }
  if (filePart.data.byteLength > MAX_STUDIO_UPLOAD_BYTES) {
    throw createError({ statusCode: 413, statusMessage: '产物文件超过 5 MB 限制。' });
  }

  const readField = (name: string): string => {
    const part = parts.find((p) => p.name === name);
    return part?.data ? part.data.toString('utf8').trim() : '';
  };

  const projectId = readField('projectId') || 'default-project';
  const format = readField('format').toLowerCase() || 'svg';
  if (!ALLOWED_FORMATS.has(format)) {
    throw createError({ statusCode: 400, statusMessage: `不支持的产物格式: ${format}` });
  }
  if (format === 'svg' && filePart.data.byteLength > MAX_SCENE_SVG_BYTES) {
    throw createError({ statusCode: 413, statusMessage: '单个 SVG 文件不能超过 1 MB。' });
  }

  const visibility = readField('visibility') === 'HIDDEN' ? 'HIDDEN' : 'PUBLIC';
  const filename = readField('filename') || filePart.filename || `motionsvg-artifact.${format}`;
  const ownerKey = resolveStudioOwnerKey(event);

  return uploadStudioArtifactToVork({
    ownerKey,
    projectId,
    filename,
    format,
    visibility,
    bytes: filePart.data,
    mimeType: filePart.type || 'application/octet-stream',
  });
});
