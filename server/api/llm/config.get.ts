import { defineEventHandler } from 'h3';
import { getConfiguredProviders } from '../../utils/llm-provider';

export default defineEventHandler(() => {
  return {
    providers: getConfiguredProviders(),
  };
});
