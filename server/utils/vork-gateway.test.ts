import assert from 'node:assert/strict';
import { beforeEach, describe, it } from 'node:test';
import {
  DEFAULT_VORK_SERVER_API_BASE,
  encodeVorkFreeModelId,
  fetchVorkFreeCatalog,
  invokeVorkFreeModel,
  normalizeVorkApiBase,
  parseVorkFreeModelId,
  resetVorkCatalogCache,
  streamVorkFreeModel,
  type IVorkGatewayConfig,
} from './vork-gateway.ts';

const baseConfig = (overrides: Partial<IVorkGatewayConfig> = {}): IVorkGatewayConfig => ({
  apiBase: DEFAULT_VORK_SERVER_API_BASE,
  token: 'vk_test_token_123',
  freePlatform: '',
  freeModel: '',
  ...overrides,
});

const jsonResponse = (data: unknown, status = 200): Response => {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
};

describe('vork-gateway', () => {
  beforeEach(() => {
    resetVorkCatalogCache();
  });

  it('normalizes vork-server api base URLs consistently', () => {
    assert.equal(normalizeVorkApiBase(''), DEFAULT_VORK_SERVER_API_BASE);
    assert.equal(normalizeVorkApiBase('https://example.com/'), 'https://example.com/api/v1');
    assert.equal(normalizeVorkApiBase('https://example.com/api/v1/'), 'https://example.com/api/v1');
  });

  it('encodes and parses platform/model pairs', () => {
    const encoded = encodeVorkFreeModelId('openrouter', 'google/gemini-2.0-flash:free');
    assert.equal(encoded, 'openrouter/google/gemini-2.0-flash:free');
    assert.deepEqual(parseVorkFreeModelId(encoded), {
      platformCode: 'openrouter',
      model: 'google/gemini-2.0-flash:free',
    });
    assert.deepEqual(parseVorkFreeModelId('glm-4-flash', 'glm', ''), {
      platformCode: 'glm',
      model: 'glm-4-flash',
    });
  });

  it('returns unconfigured when VORK_SERVER_AI_TOKEN is empty', async () => {
    let called = false;
    const status = await fetchVorkFreeCatalog(baseConfig({ token: '' }), async () => {
      called = true;
      return jsonResponse({});
    });
    assert.equal(called, false);
    assert.equal(status.configured, false);
    assert.deepEqual(status.models, []);
  });

  it('loads and caches catalog models from vork-server with X-Vork-Token', async () => {
    let fetchCount = 0;
    let seenToken = '';
    const mockFetch: typeof fetch = async (_url, init) => {
      fetchCount += 1;
      seenToken = (init?.headers as Record<string, string>)['X-Vork-Token'] ?? '';
      return jsonResponse({
        success: true,
        data: [
          {
            code: 'glm',
            name: 'GLM',
            defaultModel: 'glm-4-flash',
            models: ['glm-4-flash', 'glm-4-air'],
          },
        ],
      });
    };

    const first = await fetchVorkFreeCatalog(baseConfig(), mockFetch);
    const second = await fetchVorkFreeCatalog(baseConfig(), mockFetch);

    assert.equal(fetchCount, 1);
    assert.equal(seenToken, 'vk_test_token_123');
    assert.equal(first.configured, true);
    assert.equal(first.defaultModelId, 'glm/glm-4-flash');
    assert.equal(first.models.length, 2);
    assert.deepEqual(second, first);
  });

  it('falls back to explicit VORK_SERVER_FREE_PLATFORM/MODEL when catalog request fails', async () => {
    const status = await fetchVorkFreeCatalog(
      baseConfig({ freePlatform: 'glm', freeModel: 'glm-4-flash' }),
      async () => jsonResponse({ message: 'unavailable' }, 503),
    );
    assert.equal(status.configured, true);
    assert.equal(status.defaultModelId, 'glm/glm-4-flash');
    assert.equal(status.models.length, 1);
  });

  it('invokes vork-server /ai/invoke and unwraps content and usage', async () => {
    let capturedUrl = '';
    let capturedBody: Record<string, unknown> = {};
    const mockFetch: typeof fetch = async (url, init) => {
      capturedUrl = String(url);
      capturedBody = JSON.parse(String(init?.body ?? '{}')) as Record<string, unknown>;
      return jsonResponse({
        success: true,
        data: {
          content: '<svg></svg>',
          platformCode: 'glm',
          accountCode: 'free-1',
          model: 'glm-4-flash',
          usage: {
            promptTokens: 120,
            completionTokens: 340,
            totalTokens: 460,
          },
          latencyMs: 512,
        },
      });
    };

    const res = await invokeVorkFreeModel(
      baseConfig(),
      {
        provider: 'vork-free',
        model: 'glm/glm-4-flash',
        systemPrompt: 'Generate SVG',
        messages: [{ role: 'user', content: 'draw a star' }],
        temperature: 0.4,
      },
      mockFetch,
    );

    assert.equal(capturedUrl, `${DEFAULT_VORK_SERVER_API_BASE}/ai/invoke`);
    assert.equal(capturedBody.platformCode, 'glm');
    assert.equal(capturedBody.model, 'glm-4-flash');
    assert.equal(capturedBody.callerApp, 'motionsvg-studio');
    assert.deepEqual(res, {
      content: '<svg></svg>',
      usage: {
        inputTokens: 120,
        outputTokens: 340,
      },
    });
  });

  it('propagates vork-server quota error messages and status code', async () => {
    await assert.rejects(
      () =>
        invokeVorkFreeModel(
          baseConfig({ freePlatform: 'glm', freeModel: 'glm-4-flash' }),
          {
            provider: 'vork-free',
            model: 'glm/glm-4-flash',
            messages: [{ role: 'user', content: 'hi' }],
          },
          async () =>
            jsonResponse(
              {
                success: false,
                code: 'TOKEN_DAILY_LIMIT',
                message: '该访问令牌已达每日 Token 上限',
              },
              429,
            ),
        ),
      (err: { statusCode?: number; statusMessage?: string }) => {
        assert.equal(err.statusCode, 429);
        assert.match(err.statusMessage ?? '', /每日 Token 上限/);
        return true;
      },
    );
  });

  it('streams SSE deltas, ignores heartbeat comments, and returns usage', async () => {
    const encoder = new TextEncoder();
    const chunks = [
      ': connected\n\n',
      'data: {"type":"delta","text":"<svg>"}\n\n',
      ': ping\n\n',
      'data: {"type":"delta","text":"<circle/></svg>"}\n\n',
      'data: {"type":"usage","usage":{"promptTokens":12,"completionTokens":34}}\n\n',
      'data: {"type":"done","model":"glm-4-flash"}\n\n',
    ];
    const sseStream = new ReadableStream<Uint8Array>({
      start(controller) {
        for (const chunk of chunks) {
          controller.enqueue(encoder.encode(chunk));
        }
        controller.close();
      },
    });
    const deltas: number[] = [];

    const res = await streamVorkFreeModel(
      baseConfig({ freePlatform: 'glm', freeModel: 'glm-4-flash' }),
      {
        provider: 'vork-free',
        model: 'glm/glm-4-flash',
        messages: [{ role: 'user', content: 'draw' }],
      },
      {
        onDelta: (_delta, totalChars) => deltas.push(totalChars),
        fetcher: async (url, init) => {
          assert.equal(String(url), `${DEFAULT_VORK_SERVER_API_BASE}/ai/stream`);
          const parsedBody = JSON.parse(String(init?.body ?? '{}')) as Record<string, unknown>;
          assert.equal('maxTokens' in parsedBody, false);
          return new Response(sseStream, {
            status: 200,
            headers: { 'Content-Type': 'text/event-stream' },
          });
        },
      },
    );

    assert.equal(res.content, '<svg><circle/></svg>');
    assert.deepEqual(res.usage, { inputTokens: 12, outputTokens: 34 });
    assert.deepEqual(deltas, [5, 20]);
  });

  it('propagates SSE error events from vork-server stream', async () => {
    const encoder = new TextEncoder();
    const sseStream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(encoder.encode(': connected\n\n'));
        controller.enqueue(encoder.encode('data: {"type":"error","message":"上游模型超时"}\n\n'));
        controller.close();
      },
    });

    await assert.rejects(
      () =>
        streamVorkFreeModel(
          baseConfig({ freePlatform: 'glm', freeModel: 'glm-4-flash' }),
          {
            provider: 'vork-free',
            model: 'glm/glm-4-flash',
            messages: [{ role: 'user', content: 'draw' }],
          },
          {
            fetcher: async () =>
              new Response(sseStream, {
                status: 200,
                headers: { 'Content-Type': 'text/event-stream' },
              }),
          },
        ),
      (err: { statusCode?: number; statusMessage?: string }) => {
        assert.equal(err.statusCode, 502);
        assert.match(err.statusMessage ?? '', /上游模型超时/);
        return true;
      },
    );
  });
});
