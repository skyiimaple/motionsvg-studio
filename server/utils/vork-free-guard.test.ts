import assert from 'node:assert/strict';
import { beforeEach, describe, it } from 'node:test';
import {
  checkVorkFreeIpQuota,
  checkVorkFreeOrigin,
  DEFAULT_VORK_FREE_ORIGINS,
  parseAllowedOriginsEnv,
  resetVorkFreeGuardState,
} from './vork-free-guard.ts';

describe('vork-free-guard', () => {
  beforeEach(() => {
    resetVorkFreeGuardState();
  });

  it('allows configured production origin and rejects unknown or missing origins', () => {
    const allowedOrigin = DEFAULT_VORK_FREE_ORIGINS[0];
    assert.equal(checkVorkFreeOrigin(allowedOrigin, undefined).ok, true);
    assert.equal(checkVorkFreeOrigin(undefined, `${allowedOrigin}/gallery`).ok, true);

    const missing = checkVorkFreeOrigin(undefined, undefined);
    assert.equal(missing.ok, false);
    assert.equal(missing.statusCode, 403);

    const evil = checkVorkFreeOrigin('https://evil.example', undefined);
    assert.equal(evil.ok, false);
    assert.equal(evil.statusCode, 403);
  });

  it('only allows localhost origins when allowLocalhost is enabled', () => {
    assert.equal(
      checkVorkFreeOrigin('http://localhost:3000', undefined, { allowLocalhost: false }).ok,
      false,
    );
    assert.equal(
      checkVorkFreeOrigin('http://localhost:3000', undefined, { allowLocalhost: true }).ok,
      true,
    );
    assert.equal(
      checkVorkFreeOrigin('http://127.0.0.1:3100', undefined, { allowLocalhost: true }).ok,
      true,
    );
  });

  it('parses comma-separated allowed origins from env', () => {
    const origins = parseAllowedOriginsEnv('https://example.com/, https://app.example.com/path');
    assert.deepEqual(origins, ['https://example.com', 'https://app.example.com']);
  });

  it('enforces per-IP per-minute limit and resets after window passes', () => {
    const t0 = Date.parse('2026-12-26T04:00:00Z');
    assert.equal(
      checkVorkFreeIpQuota('1.2.3.4', 'generate', { rpmLimit: 2, dailyLimit: 10 }, t0).ok,
      true,
    );
    assert.equal(
      checkVorkFreeIpQuota('1.2.3.4', 'generate', { rpmLimit: 2, dailyLimit: 10 }, t0 + 1000).ok,
      true,
    );

    const blocked = checkVorkFreeIpQuota(
      '1.2.3.4',
      'generate',
      { rpmLimit: 2, dailyLimit: 10 },
      t0 + 2000,
    );
    assert.equal(blocked.ok, false);
    assert.equal(blocked.statusCode, 429);

    const afterWindow = checkVorkFreeIpQuota(
      '1.2.3.4',
      'generate',
      { rpmLimit: 2, dailyLimit: 10 },
      t0 + 61_000,
    );
    assert.equal(afterWindow.ok, true);
  });

  it('enforces per-IP daily limit and resets on next Asia/Shanghai day', () => {
    const beforeMidnight = Date.parse('2026-12-26T15:50:00Z'); // 23:50 Asia/Shanghai
    const afterMidnight = Date.parse('2026-12-26T16:10:00Z'); // 00:10 next day Asia/Shanghai

    assert.equal(
      checkVorkFreeIpQuota('5.6.7.8', 'generate', { rpmLimit: 10, dailyLimit: 2 }, beforeMidnight)
        .ok,
      true,
    );
    assert.equal(
      checkVorkFreeIpQuota(
        '5.6.7.8',
        'generate',
        { rpmLimit: 10, dailyLimit: 2 },
        beforeMidnight + 1000,
      ).ok,
      true,
    );
    const blocked = checkVorkFreeIpQuota(
      '5.6.7.8',
      'generate',
      { rpmLimit: 10, dailyLimit: 2 },
      beforeMidnight + 2000,
    );
    assert.equal(blocked.ok, false);
    assert.equal(blocked.statusCode, 429);
    assert.match(blocked.message ?? '', /今日免费通道次数已达上限/);

    const nextDay = checkVorkFreeIpQuota(
      '5.6.7.8',
      'generate',
      { rpmLimit: 10, dailyLimit: 2 },
      afterMidnight,
    );
    assert.equal(nextDay.ok, true);
  });
});
