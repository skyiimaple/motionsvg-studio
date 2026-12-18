import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createError, defineEventHandler, setResponseHeader } from 'h3';

// Nitro only serves public files that were present at build time. This route
// reads the release REVISION file from the process working directory instead.
export default defineEventHandler((event) => {
  const path = resolve(process.cwd(), 'REVISION');
  let revision: string;
  try {
    revision = readFileSync(path, 'utf8');
  } catch (error) {
    if (isMissingFile(error)) {
      throw createError({ statusCode: 404, statusMessage: 'Revision is not available' });
    }
    throw error;
  }
  setResponseHeader(event, 'content-type', 'text/plain; charset=utf-8');
  setResponseHeader(event, 'cache-control', 'no-store');
  return revision;
});

function isMissingFile(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 'ENOENT';
}
