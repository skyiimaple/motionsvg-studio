import { defineEventHandler } from 'h3';
import { getConfiguredProviders, getVorkFreeStatus } from '../../utils/llm-provider';

export default defineEventHandler(async () => {
  const [providers, vorkFree] = await Promise.all([
    Promise.resolve(getConfiguredProviders()),
    getVorkFreeStatus(),
  ]);
  return {
    providers,
    vorkFree,
  };
});
