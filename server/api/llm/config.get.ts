import { defineEventHandler } from 'h3';
import { getConfiguredProviders, getPraxisFreeStatus } from '../../utils/llm-provider';

export default defineEventHandler(async () => {
  const [providers, praxisFree] = await Promise.all([
    Promise.resolve(getConfiguredProviders()),
    getPraxisFreeStatus(),
  ]);
  return {
    providers,
    praxisFree,
  };
});
