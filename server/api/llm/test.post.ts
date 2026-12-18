import { defineEventHandler, readBody } from 'h3';
import { dispatchLlmRequest, type ILlmServerRequestBody } from '../../utils/llm-provider';

export default defineEventHandler(async (event) => {
  const body = await readBody<ILlmServerRequestBody>(event);
  try {
    const result = await dispatchLlmRequest({
      ...(body ?? {}),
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
