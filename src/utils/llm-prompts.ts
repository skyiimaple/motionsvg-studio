import type {
  AspectRatioType,
  IChatMessage,
  ISceneItem,
  SceneTransitionType,
  StylePresetIdType,
} from '@/types/animation';
import type { ILlmMessage } from '@/types/llm';
import { DEFAULT_SCENE_DURATION_MS, getAspectRatioSpec } from '@/constants/stage-config';
import { getStylePresetById } from '@/constants/style-presets';
import { assertSvgWithinLimit, sanitizeSvgMarkup } from '@/utils/svg-sanitizer';

export interface IParsedVideoResponse {
  title: string;
  summary: string;
  scenes: ISceneItem[];
}

const DEFAULT_MAX_HISTORY_MESSAGES = 6;

export const buildConversationMessages = (
  chatHistory: ReadonlyArray<Pick<IChatMessage, 'role' | 'content'>>,
  currentUserContent: string,
  maxHistoryMessages = DEFAULT_MAX_HISTORY_MESSAGES,
): ILlmMessage[] => {
  const normalized: ILlmMessage[] = [];

  for (const item of chatHistory) {
    const text = item.content.trim();
    if (!text) {
      continue;
    }
    if (normalized.length === 0 && item.role !== 'user') {
      continue;
    }
    const prev = normalized[normalized.length - 1];
    if (prev && prev.role === item.role) {
      prev.content = `${prev.content}\n\n${text}`;
    } else {
      normalized.push({ role: item.role, content: text });
    }
  }

  const limit = Math.max(0, maxHistoryMessages);
  let recent = limit === 0 ? [] : normalized.slice(-limit);
  while (recent.length > 0 && recent[0].role !== 'user') {
    recent = recent.slice(1);
  }

  const currentText = currentUserContent.trim();
  const last = recent[recent.length - 1];
  if (last && last.role === 'user') {
    return [...recent.slice(0, -1), { role: 'user', content: `${last.content}\n\n${currentText}` }];
  }

  return [...recent, { role: 'user', content: currentText }];
};

export const buildMultiSceneContextSummary = (
  scenes: ReadonlyArray<ISceneItem>,
  maxChars = 12000,
): string => {
  if (scenes.length === 0) {
    return '';
  }

  const header =
    '[CURRENT_STORYBOARD]\nBelow are the current scenes. Keep unchanged scenes intact when applying targeted edits.\n';
  const safeMax = Math.max(header.length, maxChars);
  let remaining = safeMax - header.length;

  const metaBlocks = scenes.map((scene, index) => {
    return [
      `Scene ${index + 1}:`,
      `  title: ${scene.title}`,
      `  durationMs: ${scene.durationMs}`,
      `  transition: ${scene.transition}`,
      `  subtitle: ${scene.subtitle}`,
    ].join('\n');
  });

  const baseLength =
    metaBlocks.reduce((sum, block) => sum + block.length, 0) + Math.max(0, scenes.length - 1) * 2;
  const svgBudgetTotal = Math.max(0, remaining - baseLength - scenes.length * 16);
  const perSceneSvgBudget = scenes.length > 0 ? Math.floor(svgBudgetTotal / scenes.length) : 0;

  const lines: string[] = [];
  for (let i = 0; i < scenes.length; i += 1) {
    const scene = scenes[i];
    let block = metaBlocks[i];
    if (perSceneSvgBudget >= 80 && remaining > block.length) {
      const rawSvg = scene.svgMarkup.trim();
      const snippet =
        rawSvg.length <= perSceneSvgBudget
          ? rawSvg
          : `${rawSvg.slice(0, perSceneSvgBudget - 15)}... [truncated]`;
      block = `${block}\n  svgMarkup: ${snippet}`;
    }
    if (lines.length > 0) {
      if (remaining <= 2) break;
      remaining -= 2;
    }
    if (block.length > remaining) {
      if (remaining > 15) {
        lines.push(`${block.slice(0, remaining - 15)}... [truncated]`);
      }
      break;
    }
    lines.push(block);
    remaining -= block.length;
  }

  return `${header}${lines.join('\n\n')}`;
};

export const buildSingleSvgSystemPrompt = (
  aspectRatio: AspectRatioType,
  stylePreset: StylePresetIdType,
  hasUploadedSvg: boolean,
): string => {
  const ratio = getAspectRatioSpec(aspectRatio);
  const preset = getStylePresetById(stylePreset);

  return [
    'You are MotionSVG AI, an expert vector motion designer.',
    `Generate a single self-contained animated <svg> with viewBox="0 0 ${ratio.width} ${ratio.height}" and xmlns="http://www.w3.org/2000/svg".`,
    `Visual style preset "${preset.name}": ${preset.promptGuide}`,
    `Preferred palette: ${preset.palette.join(', ')}.`,
    'Animation rules:',
    '- Put ALL animations inside <style>...</style> inside the <svg> using CSS @keyframes and animation properties.',
    '- Use smooth easing (cubic-bezier(0.22, 1, 0.36, 1)), staggered delays, stroke-dasharray/stroke-dashoffset line drawing, and transform-box: fill-box; transform-origin: center for rotating/scaling shapes.',
    '- NEVER include <script>, <iframe>, <foreignObject>, external image URLs, or inline event handlers.',
    hasUploadedSvg
      ? '- The user provided a static SVG in the message. Preserve its vector shapes/paths and group them thoughtfully with rich CSS keyframe animations.'
      : '- Craft rich, layered vector artwork with clear visual hierarchy, clean typography, and balanced negative space.',
    'Output ONLY the raw <svg>...</svg> markup with no extra prose.',
  ].join('\n');
};

export const buildMultiSceneSystemPrompt = (
  aspectRatio: AspectRatioType,
  stylePreset: StylePresetIdType,
  sceneCount: number,
  targetSingleSceneOnly: boolean,
): string => {
  const ratio = getAspectRatioSpec(aspectRatio);
  const preset = getStylePresetById(stylePreset);

  if (targetSingleSceneOnly) {
    return [
      'You are MotionSVG AI, a motion graphics director.',
      'Refine or regenerate ONE scene as valid JSON with schema: {"title":"...","durationMs":4500,"transition":"fade|slide-left|zoom|cut","subtitle":"...","svgMarkup":"<svg ...>...</svg>"}.',
      `Required SVG viewBox: "0 0 ${ratio.width} ${ratio.height}".`,
      `Style preset "${preset.name}": ${preset.promptGuide}`,
      'Put all animations in <style>@keyframes...</style> inside the SVG. Never use <script> or external URLs.',
      'Return valid JSON only.',
    ].join('\n');
  }

  return [
    'You are MotionSVG AI, an AI explainer video director similar to svganimate.ai.',
    `Create a ${sceneCount}-scene animated SVG explainer video returned strictly as valid JSON:`,
    '{',
    '  "title": "Short project title",',
    '  "summary": "Brief summary in Chinese",',
    '  "scenes": [',
    '    {',
    '      "title": "01 · Scene Title",',
    '      "durationMs": 4500,',
    '      "transition": "fade",',
    '      "subtitle": "Concise voiceover subtitle in Chinese (18-36 chars)",',
    `      "svgMarkup": "<svg xmlns=\\"http://www.w3.org/2000/svg\\" viewBox=\\"0 0 ${ratio.width} ${ratio.height}\\">...</svg>"`,
    '    }',
    '  ]',
    '}',
    `Style preset "${preset.name}": ${preset.promptGuide}`,
    `Palette: ${preset.palette.join(', ')}.`,
    'Use CSS @keyframes inside each SVG <style> tag. Never use <script>, <iframe>, or external URLs.',
    'Output ONLY valid JSON.',
  ].join('\n');
};

const stripCodeFences = (raw: string): string => {
  return raw
    .replace(/^```(?:json|xml|svg|html)?\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
};

const VALID_TRANSITIONS = new Set<SceneTransitionType>(['fade', 'slide-left', 'zoom', 'cut']);

const normalizeTransition = (value: unknown): SceneTransitionType => {
  if (typeof value === 'string' && VALID_TRANSITIONS.has(value as SceneTransitionType)) {
    return value as SceneTransitionType;
  }
  return 'fade';
};

export const parseSingleSvgResponse = (raw: string): string => {
  const cleaned = stripCodeFences(raw);
  const svg = sanitizeSvgMarkup(cleaned);
  assertSvgWithinLimit(svg, '单个 SVG');
  return svg;
};

export const parseSingleSceneJsonResponse = (
  raw: string,
  stylePreset: StylePresetIdType,
  fallbackTitle: string,
): ISceneItem => {
  const cleaned = stripCodeFences(raw);
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');

  if (start !== -1 && end > start) {
    try {
      const parsed = JSON.parse(cleaned.slice(start, end + 1)) as Record<string, unknown>;
      const svgRaw = typeof parsed.svgMarkup === 'string' ? parsed.svgMarkup : cleaned;
      const svgMarkup = sanitizeSvgMarkup(svgRaw);
      assertSvgWithinLimit(svgMarkup, '当前幕 SVG');
      return {
        id: `scene-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title:
          typeof parsed.title === 'string' && parsed.title.trim()
            ? parsed.title.trim()
            : fallbackTitle,
        durationMs:
          typeof parsed.durationMs === 'number' && parsed.durationMs >= 1500
            ? Math.min(15000, Math.round(parsed.durationMs))
            : DEFAULT_SCENE_DURATION_MS,
        transition: normalizeTransition(parsed.transition),
        subtitle: typeof parsed.subtitle === 'string' ? parsed.subtitle.trim() : '',
        svgMarkup,
        stylePreset,
      };
    } catch (err) {
      if (err instanceof Error && err.message.includes('1 MB')) {
        throw err;
      }
      // Fall through to SVG extraction
    }
  }

  const svgMarkup = sanitizeSvgMarkup(cleaned);
  assertSvgWithinLimit(svgMarkup, '当前幕 SVG');
  return {
    id: `scene-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: fallbackTitle,
    durationMs: DEFAULT_SCENE_DURATION_MS,
    transition: 'fade',
    subtitle: '',
    svgMarkup,
    stylePreset,
  };
};

export const parseMultiSceneResponse = (
  raw: string,
  stylePreset: StylePresetIdType,
  fallbackTitle: string,
): IParsedVideoResponse => {
  const cleaned = stripCodeFences(raw);
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');

  if (start === -1 || end <= start) {
    throw new Error('模型未返回有效的多场景 JSON，请重试或切换模型。');
  }

  const parsed = JSON.parse(cleaned.slice(start, end + 1)) as {
    title?: unknown;
    summary?: unknown;
    scenes?: unknown;
  };

  if (!Array.isArray(parsed.scenes) || parsed.scenes.length === 0) {
    throw new Error('模型返回的 scenes 列表为空，请重试。');
  }

  const scenes: ISceneItem[] = parsed.scenes.map((item, idx) => {
    const record = (typeof item === 'object' && item !== null ? item : {}) as Record<
      string,
      unknown
    >;
    const rawTitle =
      typeof record.title === 'string' && record.title.trim()
        ? record.title.trim()
        : `0${idx + 1} · 分镜场景`;
    const rawSvg = typeof record.svgMarkup === 'string' ? record.svgMarkup : '';
    const svgMarkup = sanitizeSvgMarkup(rawSvg);
    assertSvgWithinLimit(svgMarkup, `第 ${idx + 1} 幕 SVG`);
    return {
      id: `scene-${Date.now()}-${idx + 1}`,
      title: rawTitle,
      durationMs:
        typeof record.durationMs === 'number' && record.durationMs >= 1500
          ? Math.min(15000, Math.round(record.durationMs))
          : DEFAULT_SCENE_DURATION_MS,
      transition: normalizeTransition(record.transition),
      subtitle: typeof record.subtitle === 'string' ? record.subtitle.trim() : '',
      svgMarkup,
      stylePreset,
    };
  });

  return {
    title:
      typeof parsed.title === 'string' && parsed.title.trim() ? parsed.title.trim() : fallbackTitle,
    summary:
      typeof parsed.summary === 'string' && parsed.summary.trim()
        ? parsed.summary.trim()
        : `已生成 ${scenes.length} 幕 SVG 解说分镜。`,
    scenes,
  };
};
