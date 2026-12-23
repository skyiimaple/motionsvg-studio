import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { computeFrameWaitMs } from '@/utils/export-engine';
import {
  buildConversationMessages,
  parseMultiSceneResponse,
  parseSingleSceneJsonResponse,
  parseSingleSvgResponse,
} from '@/utils/llm-prompts';
import { sanitizeSvgMarkup } from '@/utils/svg-sanitizer';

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
});

describe('computeFrameWaitMs', () => {
  it('compensates render latency and clamps lag to zero', () => {
    const interval = 1000 / 24;
    assert.equal(computeFrameWaitMs(0, interval, 1000, 1015), 27);
    assert.equal(computeFrameWaitMs(1, interval, 1000, 1060), 23);
    assert.equal(computeFrameWaitMs(2, interval, 1000, 1200), 0);
  });
});
