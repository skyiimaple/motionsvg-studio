import { defineEventHandler, readBody } from 'h3';
import { dispatchLlmRequest, type ILlmServerRequestBody } from '../../utils/llm-provider';

export default defineEventHandler(async (event) => {
  const body = await readBody<ILlmServerRequestBody>(event);
  return dispatchLlmRequest(body ?? {});
});
