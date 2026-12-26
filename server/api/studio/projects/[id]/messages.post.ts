import { createError, defineEventHandler, getRouterParam, readBody } from 'h3';
import { requestPraxisStorageJson, resolveStudioOwnerKey } from '../../../../utils/praxis-storage';

export default defineEventHandler(async (event) => {
  const id = (getRouterParam(event, 'id') ?? '').trim();
  if (!id) {
    throw createError({ statusCode: 400, statusMessage: '缺少项目 ID' });
  }
  const ownerKey = resolveStudioOwnerKey(event);
  const body = (await readBody<Record<string, unknown>>(event)) ?? {};
  return requestPraxisStorageJson(`motionsvg/projects/${encodeURIComponent(id)}/messages`, {
    method: 'POST',
    body: JSON.stringify({
      ...body,
      ownerKey,
    }),
  });
});
