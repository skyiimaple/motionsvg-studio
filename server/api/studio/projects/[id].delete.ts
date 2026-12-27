import { createError, defineEventHandler, getRouterParam } from 'h3';
import { assertLlmRateLimit, assertStudioOrigin } from '../../../utils/llm-request-guard';
import { requestVorkStorageJson, resolveStudioOwnerKey } from '../../../utils/vork-storage';

export default defineEventHandler(async (event) => {
  assertStudioOrigin(event);
  assertLlmRateLimit(event, 'studio-write', 30);
  const id = (getRouterParam(event, 'id') ?? '').trim();
  if (!id) {
    throw createError({ statusCode: 400, statusMessage: '缺少项目 ID' });
  }
  const ownerKey = resolveStudioOwnerKey(event);
  const qs = new URLSearchParams({ ownerKey });
  await requestVorkStorageJson(`motionsvg/projects/${encodeURIComponent(id)}?${qs.toString()}`, {
    method: 'DELETE',
  });
  return { ok: true };
});
