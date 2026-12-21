import { defineEventHandler } from 'h3';
import { dispatchLlmRequest } from '../../utils/llm-provider';
import {
  assertLlmRateLimit,
  LLM_GENERATE_RATE_LIMIT,
  readLimitedLlmBody,
  sanitizeLlmRequestBody,
} from '../../utils/llm-request-guard';

export default defineEventHandler(async (event) => {
  assertLlmRateLimit(event, 'generate', LLM_GENERATE_RATE_LIMIT);
  const body = sanitizeLlmRequestBody(await readLimitedLlmBody(event));
  return dispatchLlmRequest(body);
});
