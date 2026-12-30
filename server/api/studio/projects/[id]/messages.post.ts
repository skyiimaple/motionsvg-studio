import { createError, defineEventHandler, getRouterParam } from 'h3';
import {
  assertLlmRateLimit,
  assertStudioOrigin,
  readLimitedJsonBody,
} from '../../../../utils/llm-request-guard';
import { requestVorkStorageJson, resolveStudioOwnerKey } from '../../../../utils/vork-storage';
import { findOversizedSceneSvgError } from '../../../../utils/vork-storage-helpers';

const MAX_MESSAGES_BODY_BYTES = 2 * 1024 * 1024;

export default defineEventHandler(async (event) => {
  assertStudioOrigin(event);
  assertLlmRateLimit(event, 'studio-write', 60);
  const id = (getRouterParam(event, 'id') ?? '').trim();
  if (!id) {
    throw createError({ statusCode: 400, statusMessage: '缺少项目 ID' });
  }
  const ownerKey = resolveStudioOwnerKey(event);
  const body = await readLimitedJsonBody(event, MAX_MESSAGES_BODY_BYTES);
  const svgErr = findOversizedSceneSvgError(body);
  if (svgErr) {
    throw createError({ statusCode: 413, statusMessage: svgErr });
  }
  return requestVorkStorageJson(`motionsvg/projects/${encodeURIComponent(id)}/messages`, {
    method: 'POST',
    body: JSON.stringify({
      ...body,
      ownerKey,
    }),
  });
});
