import { defineEventHandler } from 'h3';
import { dispatchLlmRequest } from '../../utils/llm-provider';
import {
  assertLlmRateLimit,
  assertVorkFreeGuard,
  LLM_GENERATE_RATE_LIMIT,
  readLimitedLlmBody,
  sanitizeLlmRequestBody,
} from '../../utils/llm-request-guard';
import { VORK_FREE_PROVIDER_ID } from '../../utils/vork-gateway';

export default defineEventHandler(async (event) => {
  assertLlmRateLimit(event, 'generate', LLM_GENERATE_RATE_LIMIT);
  const body = sanitizeLlmRequestBody(await readLimitedLlmBody(event));
  if (body.provider === VORK_FREE_PROVIDER_ID) {
    assertVorkFreeGuard(event, 'generate');
  }
  return dispatchLlmRequest(body);
});
