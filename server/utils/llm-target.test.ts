import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { DEFAULT_OPENAI_BASE, resolveLlmTarget, type ILlmRuntimeSecrets } from './llm-target.ts';

const secrets: ILlmRuntimeSecrets = {
  openaiApiKey: 'server-openai-key',
  openaiBaseUrl: DEFAULT_OPENAI_BASE,
  anthropicApiKey: 'server-anthropic-key',
  anthropicBaseUrl: 'https://api.anthropic.com',
  geminiApiKey: 'server-gemini-key',
  geminiBaseUrl: 'https://generativelanguage.googleapis.com/v1beta',
};

describe('resolveLlmTarget', () => {
  it('never falls back to the server OpenAI key for custom providers', () => {
    assert.throws(
      () => resolveLlmTarget('custom', '', 'https://api.deepseek.com/v1', secrets),
      /需要填写你自己的 API Key/,
    );
  });

  it('uses a client key with a custom public URL', () => {
    const target = resolveLlmTarget('custom', 'user-key', 'https://api.deepseek.com/v1/', secrets);
    assert.deepEqual(target, {
      apiKey: 'user-key',
      baseUrl: 'https://api.deepseek.com/v1',
      clientSuppliedUrl: true,
    });
  });

  it('ignores a client-chosen URL when using a server-side provider key', () => {
    const target = resolveLlmTarget('openai', '', 'https://evil.example/v1', secrets);
    assert.equal(target.apiKey, 'server-openai-key');
    assert.equal(target.baseUrl, DEFAULT_OPENAI_BASE);
    assert.equal(target.clientSuppliedUrl, false);
  });

  it('allows a client-supplied URL only together with the user key', () => {
    const target = resolveLlmTarget('openai', 'user-key', 'https://proxy.example/v1', secrets);
    assert.equal(target.apiKey, 'user-key');
    assert.equal(target.baseUrl, 'https://proxy.example/v1');
    assert.equal(target.clientSuppliedUrl, true);
  });
});
