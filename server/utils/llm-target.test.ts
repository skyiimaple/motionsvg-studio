import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  DEFAULT_PROVIDER_BASE_URLS,
  resolveLlmTarget,
  type ILlmRuntimeSecrets,
} from './llm-target.ts';

const emptySecret = (
  provider: keyof typeof DEFAULT_PROVIDER_BASE_URLS,
): { apiKey: string; baseUrl: string; defaultBaseUrl: string } => ({
  apiKey: '',
  baseUrl: DEFAULT_PROVIDER_BASE_URLS[provider],
  defaultBaseUrl: DEFAULT_PROVIDER_BASE_URLS[provider],
});

const secrets: ILlmRuntimeSecrets = {
  openai: {
    apiKey: 'server-openai-key',
    baseUrl: DEFAULT_PROVIDER_BASE_URLS.openai,
    defaultBaseUrl: DEFAULT_PROVIDER_BASE_URLS.openai,
  },
  anthropic: emptySecret('anthropic'),
  gemini: emptySecret('gemini'),
  kimi: emptySecret('kimi'),
  glm: emptySecret('glm'),
  deepseek: {
    apiKey: 'server-deepseek-key',
    baseUrl: DEFAULT_PROVIDER_BASE_URLS.deepseek,
    defaultBaseUrl: DEFAULT_PROVIDER_BASE_URLS.deepseek,
  },
  qwen: emptySecret('qwen'),
};

describe('resolveLlmTarget', () => {
  it('never falls back to a server key for custom providers', () => {
    assert.throws(
      () => resolveLlmTarget('custom', '', 'https://api.deepseek.com/v1', secrets),
      /需要填写你自己的 API Key/,
    );
  });

  it('uses a client key with a custom public URL', () => {
    const target = resolveLlmTarget(
      'my-gateway',
      'user-key',
      'https://llm.example.com/v1/',
      secrets,
    );
    assert.deepEqual(target, {
      apiKey: 'user-key',
      baseUrl: 'https://llm.example.com/v1',
      clientSuppliedUrl: true,
    });
  });

  it('ignores a client-chosen URL when a server-side provider key is configured', () => {
    const target = resolveLlmTarget('openai', 'user-key', 'https://evil.example/v1', secrets);
    assert.equal(target.apiKey, 'server-openai-key');
    assert.equal(target.baseUrl, DEFAULT_PROVIDER_BASE_URLS.openai);
    assert.equal(target.clientSuppliedUrl, false);
  });

  it('allows a client-supplied URL when only the user key is available', () => {
    const target = resolveLlmTarget('qwen', 'user-key', 'https://proxy.example/v1', secrets);
    assert.equal(target.apiKey, 'user-key');
    assert.equal(target.baseUrl, 'https://proxy.example/v1');
    assert.equal(target.clientSuppliedUrl, true);
  });
});
