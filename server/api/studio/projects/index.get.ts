import { defineEventHandler, getQuery } from 'h3';
import { requestPraxisStorageJson, resolveStudioOwnerKey } from '../../../utils/praxis-storage';

export default defineEventHandler(async (event) => {
  const ownerKey = resolveStudioOwnerKey(event);
  const query = getQuery(event);
  const pageIndex = Math.max(1, Number(query.pageIndex ?? 1) || 1);
  const pageSize = Math.min(50, Math.max(1, Number(query.pageSize ?? 20) || 20));
  const qs = new URLSearchParams({
    ownerKey,
    pageIndex: String(pageIndex),
    pageSize: String(pageSize),
  });
  return requestPraxisStorageJson(`motionsvg/projects?${qs.toString()}`);
});
