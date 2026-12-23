import { defineEventHandler } from 'h3';
import { dispatchLlmRequest } from '../../utils/llm-provider';
import {
  assertLlmRateLimit,
  LLM_TEST_RATE_LIMIT,
  readLimitedLlmBody,
  sanitizeLlmRequestBody,
} from '../../utils/llm-request-guard';

export default defineEventHandler(async (event) => {
  assertLlmRateLimit(event, 'test', LLM_TEST_RATE_LIMIT);
  const body = sanitizeLlmRequestBody(await readLimitedLlmBody(event));
  try {
    const result = await dispatchLlmRequest({
      ...body,
      systemPrompt: 'Reply with OK only.',
      messages: [{ role: 'user', content: 'ping' }],
      temperature: 0,
    });
    return {
      ok: true,
      message: `连接成功：${result.content.slice(0, 40)}`,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : '连接测试失败';
    return {
      ok: false,
      message,
    };
  }
});
