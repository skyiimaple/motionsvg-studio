import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  buildMotionsvgAssetKey,
  findOversizedSceneSvgError,
  mapAssetsUploadResponse,
  normalizeAssetsBaseUrl,
  safeArtifactFilename,
  safePathSegment,
} from './vork-storage-helpers.ts';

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

  it('normalizes vork-assets base URLs cleanly', () => {
    assert.equal(normalizeAssetsBaseUrl('https://image.vorkweb.cn/'), 'https://image.vorkweb.cn');
    assert.equal(
      normalizeAssetsBaseUrl('https://image.vorkweb.cn/api/'),
      'https://image.vorkweb.cn',
    );
    assert.equal(normalizeAssetsBaseUrl('   '), '');
  });

  it('maps artifact formats to authorized vork-assets key prefixes', () => {
    assert.equal(
      buildMotionsvgAssetKey({
        ownerKey: 'guest:abc-123',
        projectId: 'proj/01',
        filename: '量子纠缠.svg',
        format: 'svg',
        timestamp: 1700000000000,
      }),
      'svg/motionsvg/guest-abc-123/proj-01/1700000000000-artifact.svg',
    );
    assert.equal(
      buildMotionsvgAssetKey({
        ownerKey: 'guest:abc',
        projectId: 'p1',
        filename: 'anim.gif',
        format: 'gif',
        timestamp: 1700000000001,
      }),
      'img/motionsvg/guest-abc/p1/1700000000001-anim.gif',
    );
    for (const fmt of ['html', 'vue', 'webm', 'mp4']) {
      const key = buildMotionsvgAssetKey({
        ownerKey: 'guest:abc',
        projectId: 'p1',
        filename: `demo.${fmt}`,
        format: fmt,
        timestamp: 1700000000002,
      });
      assert.equal(key, `library/motionsvg/guest-abc/p1/1700000000002-demo.${fmt}`);
    }
  });

  it('maps public and private vork-assets upload responses accurately', () => {
    const pubAbs = mapAssetsUploadResponse(
      {
        id: 42,
        key: 'svg/motionsvg/g/p/1-a.svg',
        visibility: 'public',
        originalName: 'demo.svg',
        sizeBytes: 2048,
        url: 'https://image.vorkweb.cn/svg/motionsvg/g/p/1-a.svg',
        createdAt: '2026-12-29T00:00:00.000Z',
      },
      {
        assetsBaseUrl: 'https://image.vorkweb.cn',
        fallbackFilename: 'fallback.svg',
        format: 'svg',
        fallbackSizeBytes: 100,
        key: 'svg/motionsvg/g/p/1-a.svg',
      },
    );
    assert.deepEqual(pubAbs, {
      fileId: 42,
      format: 'svg',
      name: 'demo.svg',
      sizeBytes: 2048,
      visibility: 'PUBLIC',
      contentPath: '/svg/motionsvg/g/p/1-a.svg',
      libraryPath: '/svg/motionsvg/g/p/1-a.svg',
      shareUrl: 'https://image.vorkweb.cn/svg/motionsvg/g/p/1-a.svg',
      createdAt: '2026-12-29T00:00:00.000Z',
    });

    const pubRel = mapAssetsUploadResponse(
      {
        id: 43,
        key: 'img/motionsvg/g/p/2-b.gif',
        visibility: 'public',
        url: '/img/motionsvg/g/p/2-b.gif',
      },
      {
        assetsBaseUrl: 'https://image.vorkweb.cn/',
        fallbackFilename: 'b.gif',
        format: 'gif',
        fallbackSizeBytes: 512,
        key: 'img/motionsvg/g/p/2-b.gif',
      },
    );
    assert.equal(pubRel.shareUrl, 'https://image.vorkweb.cn/img/motionsvg/g/p/2-b.gif');
    assert.equal(pubRel.sizeBytes, 512);
    assert.equal(pubRel.name, 'b.gif');

    const priv = mapAssetsUploadResponse(
      {
        id: 44,
        key: 'library/motionsvg/g/p/3-c.html',
        visibility: 'private',
        originalName: 'private.html',
        sizeBytes: 1024,
        url: null,
        createdAt: '2026-12-29T01:00:00.000Z',
      },
      {
        assetsBaseUrl: 'https://image.vorkweb.cn',
        fallbackFilename: 'c.html',
        format: 'html',
        fallbackSizeBytes: 100,
        key: 'library/motionsvg/g/p/3-c.html',
      },
    );
    assert.equal(priv.visibility, 'HIDDEN');
    assert.equal(priv.libraryPath, null);
    assert.equal(priv.contentPath, '/api/private/library/motionsvg/g/p/3-c.html');
    assert.equal(
      priv.shareUrl,
      'https://image.vorkweb.cn/api/private/library/motionsvg/g/p/3-c.html',
    );
  });

  it('enforces 1 MB UTF-8 limit per individual scene and snapshot scene', () => {
    const okSceneSvg = `<svg>${'a'.repeat(700_000)}</svg>`;
    assert.equal(
      findOversizedSceneSvgError({
        scenes: [{ svgMarkup: okSceneSvg }, { svgMarkup: okSceneSvg }],
      }),
      null,
    );

    // 400,000 Chinese chars < 1M chars, but ~1.2 MB UTF-8
    const bigChineseSvg = `<svg>${'中'.repeat(400_000)}</svg>`;
    const sceneErr = findOversizedSceneSvgError({
      scenes: [{ svgMarkup: okSceneSvg }, { svgMarkup: bigChineseSvg }],
    });
    assert.match(sceneErr ?? '', /第 2 幕 SVG 超过 1 MB/);

    const snapErr = findOversizedSceneSvgError({
      messages: [
        {
          id: 'm1',
          snapshotScenes: [{ svgMarkup: bigChineseSvg }],
        },
      ],
    });
    assert.match(snapErr ?? '', /历史快照.*第 1 幕 SVG 超过 1 MB/);
  });
});
