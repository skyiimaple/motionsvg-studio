import { createError, defineEventHandler, getRouterParam } from 'h3';
import { requestPraxisStorageJson, resolveStudioOwnerKey } from '../../../utils/praxis-storage';

export default defineEventHandler(async (event) => {
  const id = (getRouterParam(event, 'id') ?? '').trim();
  if (!id) {
    throw createError({ statusCode: 400, statusMessage: '缺少项目 ID' });
  }
  const ownerKey = resolveStudioOwnerKey(event);
  const qs = new URLSearchParams({ ownerKey });
  await requestPraxisStorageJson(
    `motionsvg/projects/${encodeURIComponent(id)}?${qs.toString()}`,
    { method: 'DELETE' },
  );
  return { ok: true };
});
