import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  assertSafeClientBaseUrl,
  isBlockedIpAddress,
  LlmUrlGuardError,
  parseClientBaseUrl,
} from './llm-url-guard.ts';

describe('isBlockedIpAddress', () => {
  it('blocks loopback, private, link-local, and metadata addresses', () => {
    for (const address of [
      '127.0.0.1',
      '10.0.0.8',
      '192.168.1.20',
      '172.16.0.4',
      '169.254.169.254',
      '100.64.1.2',
      '::1',
      'fc00::1',
      'fe80::1',
      '::ffff:127.0.0.1',
      '::ffff:7f00:1',
    ]) {
      assert.equal(isBlockedIpAddress(address), true, address);
    }
  });

  it('allows public unicast addresses', () => {
    assert.equal(isBlockedIpAddress('1.1.1.1'), false);
    assert.equal(isBlockedIpAddress('8.8.8.8'), false);
  });
});

describe('parseClientBaseUrl', () => {
  it('accepts public HTTPS endpoints', () => {
    const parsed = parseClientBaseUrl('https://api.deepseek.com/v1');
    assert.equal(parsed.hostname, 'api.deepseek.com');
  });

  it('rejects HTTP, credentials, localhost, and private IP literals', () => {
    const rejected = [
      'http://api.openai.com/v1',
      'https://user:pass@api.openai.com/v1',
      'https://localhost/v1',
      'https://127.0.0.1/v1',
      'https://2130706433/v1',
      'https://[::1]/v1',
      'https://169.254.169.254/latest/meta-data',
      'https://metadata.google.internal/',
      'file:///etc/passwd',
    ];
    for (const value of rejected) {
      assert.throws(() => parseClientBaseUrl(value), LlmUrlGuardError, value);
    }
  });
});

describe('assertSafeClientBaseUrl', () => {
  it('rejects hostnames that resolve to loopback', async () => {
    await assert.rejects(() => assertSafeClientBaseUrl('https://localhost/v1'), LlmUrlGuardError);
  });
});
