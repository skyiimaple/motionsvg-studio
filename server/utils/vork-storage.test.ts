import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { safeArtifactFilename, safePathSegment } from './vork-storage-helpers.ts';

describe('vork-storage-helpers', () => {
  it('preserves extensions for Chinese and very long filenames', () => {
    assert.equal(safeArtifactFilename('量子纠缠科普.svg', 'svg'), 'artifact.svg');

    const longName = `${'a'.repeat(80)}-explainer-render.webm`;
    const sanitized = safeArtifactFilename(longName, 'webm');
    assert.ok(sanitized.endsWith('.webm'));
    assert.ok(sanitized.length <= 53);
  });

  it('normalizes normal filenames and strips unsafe characters', () => {
    assert.equal(safeArtifactFilename('demo-v1.html', 'html'), 'demo-v1.html');
    assert.equal(safeArtifactFilename('../../evil name?.vue', 'vue'), 'evil-name.vue');
    assert.equal(safePathSegment('guest:1234', 'guest'), 'guest-1234');
  });
});
