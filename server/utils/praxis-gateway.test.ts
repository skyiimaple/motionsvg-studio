import assert from 'node:assert/strict';
import { beforeEach, describe, it } from 'node:test';
import {
  DEFAULT_PRAXIS_API_BASE,
  encodePraxisFreeModelId,
  fetchPraxisFreeCatalog,
  invokePraxisFreeModel,
  normalizePraxisApiBase,
  parsePraxisFreeModelId,
  resetPraxisCatalogCache,
  type IPraxisGatewayConfig,
} from './praxis-gateway.ts';

const baseConfig = (overrides: Partial<IPraxisGatewayConfig> = {}): IPraxisGatewayConfig => ({
  apiBase: DEFAULT_PRAXIS_API_BASE,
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

describe('praxis-gateway', () => {
  beforeEach(() => {
    resetPraxisCatalogCache();
  });

  it('normalizes praxis api base URLs consistently', () => {
    assert.equal(normalizePraxisApiBase(''), DEFAULT_PRAXIS_API_BASE);
    assert.equal(normalizePraxisApiBase('https://example.com/'), 'https://example.com/api/v1');
    assert.equal(
      normalizePraxisApiBase('https://example.com/api/v1/'),
      'https://example.com/api/v1',
    );
  });

  it('encodes and parses platform/model pairs', () => {
    const encoded = encodePraxisFreeModelId('openrouter', 'google/gemini-2.0-flash:free');
    assert.equal(encoded, 'openrouter/google/gemini-2.0-flash:free');
    assert.deepEqual(parsePraxisFreeModelId(encoded), {
      platformCode: 'openrouter',
      model: 'google/gemini-2.0-flash:free',
    });
    assert.deepEqual(parsePraxisFreeModelId('glm-4-flash', 'glm', ''), {
      platformCode: 'glm',
      model: 'glm-4-flash',
    });
  });

  it('returns unconfigured when PRAXIS_AI_TOKEN is empty', async () => {
    let called = false;
    const status = await fetchPraxisFreeCatalog(baseConfig({ token: '' }), async () => {
      called = true;
      return jsonResponse({});
    });
    assert.equal(called, false);
    assert.equal(status.configured, false);
    assert.deepEqual(status.models, []);
  });

  it('loads and caches catalog models from praxis with X-Vork-Token', async () => {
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

    const first = await fetchPraxisFreeCatalog(baseConfig(), mockFetch);
    const second = await fetchPraxisFreeCatalog(baseConfig(), mockFetch);

    assert.equal(fetchCount, 1);
    assert.equal(seenToken, 'vk_test_token_123');
    assert.equal(first.configured, true);
    assert.equal(first.defaultModelId, 'glm/glm-4-flash');
    assert.equal(first.models.length, 2);
    assert.deepEqual(second, first);
  });

  it('falls back to explicit PRAXIS_FREE_PLATFORM/MODEL when catalog request fails', async () => {
    const status = await fetchPraxisFreeCatalog(
      baseConfig({ freePlatform: 'glm', freeModel: 'glm-4-flash' }),
      async () => jsonResponse({ message: 'unavailable' }, 503),
    );
    assert.equal(status.configured, true);
    assert.equal(status.defaultModelId, 'glm/glm-4-flash');
    assert.equal(status.models.length, 1);
  });

  it('invokes praxis /ai/invoke and unwraps content and usage', async () => {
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

    const res = await invokePraxisFreeModel(
      baseConfig(),
      {
        provider: 'praxis-free',
        model: 'glm/glm-4-flash',
        systemPrompt: 'Generate SVG',
        messages: [{ role: 'user', content: 'draw a star' }],
        temperature: 0.4,
      },
      mockFetch,
    );

    assert.equal(capturedUrl, `${DEFAULT_PRAXIS_API_BASE}/ai/invoke`);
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

  it('propagates praxis quota error messages and status code', async () => {
    await assert.rejects(
      () =>
        invokePraxisFreeModel(
          baseConfig({ freePlatform: 'glm', freeModel: 'glm-4-flash' }),
          {
            provider: 'praxis-free',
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
});
