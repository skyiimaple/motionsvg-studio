import { defineEventHandler, getRequestHeader } from 'h3';
import { dispatchLlmRequest, readVorkGatewayConfig } from '../../utils/llm-provider';
import {
  assertLlmRateLimit,
  assertVorkFreeGuard,
  LLM_GENERATE_RATE_LIMIT,
  readLimitedLlmBody,
  sanitizeLlmRequestBody,
} from '../../utils/llm-request-guard';
import {
  streamVorkFreeModel,
  VORK_FREE_PROVIDER_ID,
  VorkGatewayError,
} from '../../utils/vork-gateway';

const HEARTBEAT_INTERVAL_MS = 5_000;
const PROGRESS_THROTTLE_MS = 250;

const readErrorInfo = (err: unknown): { statusCode: number; message: string } => {
  if (err instanceof VorkGatewayError) {
    return { statusCode: err.statusCode, message: err.statusMessage };
  }
  if (err && typeof err === 'object') {
    const record = err as { statusCode?: unknown; statusMessage?: unknown; message?: unknown };
    const statusCode = typeof record.statusCode === 'number' ? record.statusCode : 502;
    const message =
      (typeof record.statusMessage === 'string' && record.statusMessage.trim()) ||
      (typeof record.message === 'string' && record.message.trim()) ||
      '模型生成失败，请稍后重试。';
    return { statusCode, message };
  }
  return { statusCode: 502, message: '模型生成失败，请稍后重试。' };
};

export default defineEventHandler(async (event) => {
  assertLlmRateLimit(event, 'generate', LLM_GENERATE_RATE_LIMIT);
  const body = sanitizeLlmRequestBody(await readLimitedLlmBody(event));
  if (body.provider === VORK_FREE_PROVIDER_ID) {
    assertVorkFreeGuard(event, 'generate');
  }

  const accept = (getRequestHeader(event, 'accept') ?? '').toLowerCase();
  if (!accept.includes('text/event-stream')) {
    return dispatchLlmRequest(body);
  }

  const res = event.node.res;
  res.writeHead(200, {
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no',
  });
  res.write(': connected\n\n');

  const abortController = new AbortController();
  const handleClose = (): void => {
    if (!res.writableEnded) {
      abortController.abort();
    }
  };
  event.node.req.on('close', handleClose);

  const heartbeat = setInterval(() => {
    if (!res.writableEnded) {
      res.write(': ping\n\n');
    }
  }, HEARTBEAT_INTERVAL_MS);

  const sendEvent = (payload: Record<string, unknown>): void => {
    if (!res.writableEnded) {
      res.write(`data: ${JSON.stringify(payload)}\n\n`);
    }
  };

  let lastProgressAt = 0;
  try {
    const result =
      body.provider === VORK_FREE_PROVIDER_ID
        ? await streamVorkFreeModel(readVorkGatewayConfig(), body, {
            signal: abortController.signal,
            onDelta: (_delta, totalChars) => {
              const now = Date.now();
              if (now - lastProgressAt >= PROGRESS_THROTTLE_MS) {
                lastProgressAt = now;
                sendEvent({ type: 'progress', chars: totalChars });
              }
            },
          })
        : await dispatchLlmRequest(body);

    sendEvent({
      type: 'done',
      content: result.content,
      ...(result.usage ? { usage: result.usage } : {}),
    });
  } catch (err) {
    if (!abortController.signal.aborted) {
      const info = readErrorInfo(err);
      sendEvent({
        type: 'error',
        statusCode: info.statusCode,
        message: info.message,
      });
    }
  } finally {
    clearInterval(heartbeat);
    event.node.req.off('close', handleClose);
    if (!res.writableEnded) {
      res.end();
    }
  }

  return undefined;
});
