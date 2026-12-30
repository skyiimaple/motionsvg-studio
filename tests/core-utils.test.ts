import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { buildStandaloneHtmlPlayer, computeFrameWaitMs } from '@/utils/export-engine';
import {
  buildConversationMessages,
  buildMultiSceneContextSummary,
  parseMultiSceneResponse,
  parseSingleSceneJsonResponse,
  parseSingleSvgResponse,
} from '@/utils/llm-prompts';
import {
  MAX_UPLOADED_SVG_BYTES,
  sanitizeSvgMarkup,
  validateUploadedSvgFile,
} from '@/utils/svg-sanitizer';

describe('sanitizeSvgMarkup', () => {
  it('strips dangerous tags, event handlers, and javascript URIs', () => {
    const dirty = [
      '<svg onclick="alert(1)">',
      '<script>alert(1)</script>',
      '<iframe src="https://evil.test"></iframe>',
      '<foreignObject><div>bad</div></foreignObject>',
      '<link rel="stylesheet" href="https://evil.test/x.css" />',
      '<a href="javascript:alert(2)" xlink:href="data:text/html,boom"><rect width="10" height="10" onload="evil()" /></a>',
      '</svg>',
    ].join('');

    const cleaned = sanitizeSvgMarkup(dirty);
    assert.doesNotMatch(cleaned, /<script/i);
    assert.doesNotMatch(cleaned, /<iframe/i);
    assert.doesNotMatch(cleaned, /<foreignObject/i);
    assert.doesNotMatch(cleaned, /<link/i);
    assert.doesNotMatch(cleaned, /\bonclick=/i);
    assert.doesNotMatch(cleaned, /\bonload=/i);
    assert.doesNotMatch(cleaned, /javascript:/i);
    assert.doesNotMatch(cleaned, /data:text\/html/i);
    assert.match(cleaned, /xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
    assert.match(cleaned, /viewBox="0 0 1280 720"/);
  });

  it('returns fallback SVG when input is empty or contains no svg tag', () => {
    const fallback = sanitizeSvgMarkup('plain text without svg');
    assert.match(fallback, /^<svg\b/);
    assert.match(fallback, /Empty SVG/);
  });

  it('strips meta/base, dangerous CSS, vbscript/data-svg URIs, external use, and dangerous animations', () => {
    const dirty = [
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">',
      '<meta http-equiv="refresh" content="0;url=https://evil.test" />',
      '<base href="https://evil.test/" />',
      '<style>@import url("https://evil.test/x.css"); @keyframes spin { from { opacity: 0; } to { opacity: 1; } } .box { fill: url(#grad); background: url(https://evil.test/bg.png); }</style>',
      '<rect style="fill: url(#grad); behavior: expression(alert(1)); background: javascript:alert(2);" />',
      '<a href="vbscript:msgbox(1)" xlink:href="data:image/svg+xml,<svg/>"><circle r="5" /></a>',
      '<use href="https://evil.test/icon.svg#x" />',
      '<use href="#local-icon" />',
      '<set attributeName="href" to="javascript:alert(3)" />',
      '<animate attributeName="xlink:href" values="javascript:alert(4)" />',
      '</svg>',
    ].join('');

    const cleaned = sanitizeSvgMarkup(dirty);
    assert.doesNotMatch(cleaned, /<meta\b/i);
    assert.doesNotMatch(cleaned, /<base\b/i);
    assert.doesNotMatch(cleaned, /@import/i);
    assert.doesNotMatch(cleaned, /https:\/\/evil\.test/i);
    assert.doesNotMatch(cleaned, /expression\(/i);
    assert.doesNotMatch(cleaned, /javascript:/i);
    assert.doesNotMatch(cleaned, /vbscript:/i);
    assert.doesNotMatch(cleaned, /data:image\/svg\+xml/i);
    assert.doesNotMatch(cleaned, /<set\b/i);
    assert.doesNotMatch(cleaned, /<animate\b/i);
    assert.match(cleaned, /@keyframes spin/);
    assert.match(cleaned, /url\(#grad\)/);
    assert.match(cleaned, /<use href="#local-icon"/);
  });
});

describe('validateUploadedSvgFile', () => {
  it('accepts valid SVG, rejects oversized file, and rejects non-SVG text', () => {
    const valid = validateUploadedSvgFile(
      { name: 'logo.svg', size: 120 },
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/></svg>',
    );
    assert.equal(valid.ok, true);
    if (valid.ok) {
      assert.match(valid.svg, /<circle/);
    }

    const oversized = validateUploadedSvgFile(
      { name: 'huge.svg', size: MAX_UPLOADED_SVG_BYTES + 1 },
      '<svg></svg>',
    );
    assert.equal(oversized.ok, false);

    const invalid = validateUploadedSvgFile({ name: 'bad.svg', size: 20 }, 'not an svg file');
    assert.equal(invalid.ok, false);
  });
});

describe('buildConversationMessages', () => {
  it('skips leading assistant greeting, preserves recent turns, and appends current prompt', () => {
    const history = [
      { role: 'assistant' as const, content: '已载入模板《示例》' },
      { role: 'user' as const, content: '画一个脉冲雷达' },
      { role: 'assistant' as const, content: '已生成脉冲雷达动效' },
      { role: 'user' as const, content: '把颜色改成橙色' },
      { role: 'assistant' as const, content: '已将主色调改为橙色' },
    ];

    const result = buildConversationMessages(history, '加快扫描速度', 4);
    assert.deepEqual(result, [
      { role: 'user', content: '画一个脉冲雷达' },
      { role: 'assistant', content: '已生成脉冲雷达动效' },
      { role: 'user', content: '把颜色改成橙色' },
      { role: 'assistant', content: '已将主色调改为橙色' },
      { role: 'user', content: '加快扫描速度' },
    ]);
  });

  it('trims history window cleanly and merges consecutive user messages', () => {
    const history = [
      { role: 'user' as const, content: '第一轮' },
      { role: 'assistant' as const, content: '第一轮回复' },
      { role: 'user' as const, content: '第二轮失败的请求' },
    ];

    const result = buildConversationMessages(history, '重试第二轮', 2);
    assert.equal(result[0].role, 'user');
    assert.equal(result.length, 1);
    assert.match(result[0].content, /第二轮失败的请求/);
    assert.match(result[0].content, /重试第二轮/);
  });
});

describe('llm-prompts response parsers', () => {
  it('extracts and sanitizes SVG from fenced markdown output', () => {
    const raw =
      '```svg\n<svg viewBox="0 0 100 100"><circle r="10"/><script>x()</script></svg>\n```';
    const svg = parseSingleSvgResponse(raw);
    assert.match(svg, /<circle/);
    assert.doesNotMatch(svg, /<script/i);
  });

  it('normalizes scene duration and transition in single scene JSON response', () => {
    const raw = JSON.stringify({
      title: '第一幕',
      durationMs: 99999,
      transition: 'unknown-effect',
      subtitle: '旁白内容',
      svgMarkup: '<svg viewBox="0 0 1280 720"><rect width="100" height="100"/></svg>',
    });

    const scene = parseSingleSceneJsonResponse(raw, 'minimal-tech', '默认标题');
    assert.equal(scene.title, '第一幕');
    assert.equal(scene.durationMs, 15000);
    assert.equal(scene.transition, 'fade');
    assert.equal(scene.subtitle, '旁白内容');
  });

  it('parses multi-scene JSON and rejects empty scenes', () => {
    const raw = [
      '```json',
      JSON.stringify({
        title: 'AI 原理',
        summary: '共 2 幕',
        scenes: [
          {
            title: '01 · 概览',
            durationMs: 4000,
            transition: 'zoom',
            subtitle: '开场介绍',
            svgMarkup: '<svg viewBox="0 0 1280 720"><g/></svg>',
          },
          {
            title: '02 · 总结',
            durationMs: 500,
            transition: 'slide-left',
            subtitle: '结尾总结',
            svgMarkup: '<svg viewBox="0 0 1280 720"><g/></svg>',
          },
        ],
      }),
      '```',
    ].join('\n');

    const parsed = parseMultiSceneResponse(raw, 'editorial-diagram', '兜底标题');
    assert.equal(parsed.title, 'AI 原理');
    assert.equal(parsed.scenes.length, 2);
    assert.equal(parsed.scenes[0].transition, 'zoom');
    assert.equal(parsed.scenes[1].durationMs, 4500);

    assert.throws(
      () => parseMultiSceneResponse('{"title":"空","scenes":[]}', 'editorial-diagram', '兜底'),
      /scenes 列表为空/,
    );
  });

  it('enforces 1 MB limit per SVG in single and multi-scene parsers', () => {
    const hugeSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text>${'a'.repeat(1_050_000)}</text></svg>`;
    assert.throws(() => parseSingleSvgResponse(hugeSvg), /超过 1 MB/);

    const okSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text>${'a'.repeat(700_000)}</text></svg>`;
    const validMulti = parseMultiSceneResponse(
      JSON.stringify({
        title: '双幕测试',
        scenes: [
          { title: '01', durationMs: 4000, transition: 'fade', subtitle: '', svgMarkup: okSvg },
          { title: '02', durationMs: 4000, transition: 'fade', subtitle: '', svgMarkup: okSvg },
        ],
      }),
      'editorial-diagram',
      '兜底',
    );
    assert.equal(validMulti.scenes.length, 2);

    assert.throws(
      () =>
        parseMultiSceneResponse(
          JSON.stringify({
            title: '超限测试',
            scenes: [
              {
                title: '01',
                durationMs: 4000,
                transition: 'fade',
                subtitle: '',
                svgMarkup: okSvg,
              },
              {
                title: '02',
                durationMs: 4000,
                transition: 'fade',
                subtitle: '',
                svgMarkup: hugeSvg,
              },
            ],
          }),
          'editorial-diagram',
          '兜底',
        ),
      /第 2 幕 SVG 超过 1 MB/,
    );
  });
});

describe('computeFrameWaitMs', () => {
  it('compensates render latency and clamps lag to zero', () => {
    const interval = 1000 / 24;
    assert.equal(computeFrameWaitMs(0, interval, 1000, 1015), 27);
    assert.equal(computeFrameWaitMs(1, interval, 1000, 1060), 23);
    assert.equal(computeFrameWaitMs(2, interval, 1000, 1200), 0);
  });
});

describe('buildStandaloneHtmlPlayer', () => {
  it('escapes malicious title and includes transition and playback controls', () => {
    const html = buildStandaloneHtmlPlayer({
      id: 'proj-test',
      title: 'Demo </title><script>alert(1)</script>',
      description: '',
      mode: 'video',
      aspectRatio: '16:9',
      background: 'dark-grid',
      stylePreset: 'editorial-diagram',
      updatedAt: new Date().toISOString(),
      chatHistory: [],
      scenes: [
        {
          id: 's1',
          title: '01 · Scene',
          durationMs: 4000,
          transition: 'slide-left',
          subtitle: '测试字幕',
          stylePreset: 'editorial-diagram',
          svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720"><g/></svg>',
        },
      ],
    });

    assert.doesNotMatch(html, /<\/title><script>alert\(1\)<\/script>/i);
    assert.match(html, /&lt;\/title&gt;&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
    assert.match(html, /"transition":"slide-left"/);
    assert.match(html, /id="prevBtn"/);
    assert.match(html, /id="toggleBtn"/);
    assert.match(html, /id="nextBtn"/);
    assert.match(html, /id="replayBtn"/);
  });
});

describe('buildMultiSceneContextSummary', () => {
  it('includes scene metadata and respects maxChars budget', () => {
    const bigSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720"><text>${'x'.repeat(2000)}</text></svg>`;
    const summary = buildMultiSceneContextSummary(
      [
        {
          id: 's1',
          title: '01 · 开场',
          durationMs: 4000,
          transition: 'fade',
          subtitle: '第一幕字幕',
          stylePreset: 'editorial-diagram',
          svgMarkup: bigSvg,
        },
        {
          id: 's2',
          title: '02 · 结尾',
          durationMs: 5000,
          transition: 'zoom',
          subtitle: '第二幕字幕',
          stylePreset: 'editorial-diagram',
          svgMarkup: bigSvg,
        },
      ],
      600,
    );

    assert.match(summary, /\[CURRENT_STORYBOARD\]/);
    assert.match(summary, /01 · 开场/);
    assert.match(summary, /第一幕字幕/);
    assert.match(summary, /02 · 结尾/);
    assert.match(summary, /zoom/);
    assert.ok(summary.length <= 600);
  });
});
