import { defineEventHandler } from 'h3';
import { dispatchLlmRequest } from '../../utils/llm-provider';
import {
  assertLlmRateLimit,
  assertPraxisFreeGuard,
  LLM_GENERATE_RATE_LIMIT,
  readLimitedLlmBody,
  sanitizeLlmRequestBody,
} from '../../utils/llm-request-guard';
import { PRAXIS_FREE_PROVIDER_ID } from '../../utils/praxis-gateway';

export default defineEventHandler(async (event) => {
  assertLlmRateLimit(event, 'generate', LLM_GENERATE_RATE_LIMIT);
  const body = sanitizeLlmRequestBody(await readLimitedLlmBody(event));
  if (body.provider === PRAXIS_FREE_PROVIDER_ID) {
    assertPraxisFreeGuard(event, 'generate');
  }
  return dispatchLlmRequest(body);
});
