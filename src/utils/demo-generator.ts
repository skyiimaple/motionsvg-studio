import type {
  AspectRatioType,
  ISceneItem,
  SceneTransitionType,
  StylePresetIdType,
} from '@/types/animation';
import { getAspectRatioSpec } from '@/constants/stage-config';
import { getStylePresetById } from '@/constants/style-presets';
import { sanitizeSvgMarkup } from '@/utils/svg-sanitizer';

const escapeXml = (input: string): string => {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
};

const buildEmbeddedUploadedSvg = (
  uploadedSvg: string,
  x: number,
  y: number,
  width: number,
  height: number,
): string => {
  const sanitized = sanitizeSvgMarkup(uploadedSvg);
  let viewBox = '0 0 1280 720';
  let inner = '';

  if (typeof DOMParser !== 'undefined') {
    const doc = new DOMParser().parseFromString(sanitized, 'image/svg+xml');
    const root = doc.documentElement;
    if (root && root.tagName.toLowerCase() === 'svg') {
      const explicitViewBox = root.getAttribute('viewBox')?.trim();
      if (explicitViewBox) {
        viewBox = explicitViewBox;
      } else {
        const w = Number.parseFloat(root.getAttribute('width') ?? '');
        const h = Number.parseFloat(root.getAttribute('height') ?? '');
        if (Number.isFinite(w) && w > 0 && Number.isFinite(h) && h > 0) {
          viewBox = `0 0 ${w} ${h}`;
        }
      }
      inner = root.innerHTML;
    }
  } else {
    const openMatch = sanitized.match(/<svg\b([^>]*)>([\s\S]*)<\/svg>/i);
    if (openMatch) {
      const attrs = openMatch[1] ?? '';
      inner = openMatch[2] ?? '';
      const vbMatch = attrs.match(/\bviewBox\s*=\s*["']([^"']+)["']/i);
      if (vbMatch?.[1]?.trim()) {
        viewBox = vbMatch[1].trim();
      } else {
        const wMatch = attrs.match(/\bwidth\s*=\s*["']([0-9.]+)(?:px)?["']/i);
        const hMatch = attrs.match(/\bheight\s*=\s*["']([0-9.]+)(?:px)?["']/i);
        const w = wMatch ? Number.parseFloat(wMatch[1]) : Number.NaN;
        const h = hMatch ? Number.parseFloat(hMatch[1]) : Number.NaN;
        if (Number.isFinite(w) && w > 0 && Number.isFinite(h) && h > 0) {
          viewBox = `0 0 ${w} ${h}`;
        }
      }
    }
  }

  return `<svg x="${x}" y="${y}" width="${width}" height="${height}" viewBox="${escapeXml(viewBox)}" preserveAspectRatio="xMidYMid meet">${inner}</svg>`;
};

export const generateDemoSingleSvg = (
  prompt: string,
  aspectRatio: AspectRatioType,
  stylePreset: StylePresetIdType,
  uploadedSvg: string | null,
): string => {
  const ratio = getAspectRatioSpec(aspectRatio);
  const preset = getStylePresetById(stylePreset);
  const [bgColor, primary, secondary, textColor] = preset.palette;
  const cx = Math.round(ratio.width / 2);
  const cy = Math.round(ratio.height / 2);
  const safePrompt = escapeXml(prompt.trim().slice(0, 32) || 'AI 矢量动效作品');

  if (uploadedSvg && uploadedSvg.trim()) {
    const embedSize = Math.round(Math.min(ratio.width, ratio.height) * 0.52);
    const embedX = Math.round(cx - embedSize / 2);
    const embedY = Math.round(cy - 20 - embedSize / 2);
    const embeddedSvg = buildEmbeddedUploadedSvg(uploadedSvg, embedX, embedY, embedSize, embedSize);
    return sanitizeSvgMarkup(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ratio.width} ${ratio.height}">
  <style>
    @keyframes uploadFloat {
      0%, 100% { transform: translateY(0px) scale(1); }
      50% { transform: translateY(-14px) scale(1.03); }
    }
    @keyframes ringSweep {
      0% { stroke-dashoffset: 620; opacity: 0.25; }
      50% { stroke-dashoffset: 0; opacity: 0.95; }
      100% { stroke-dashoffset: -620; opacity: 0.25; }
    }
    @keyframes captionIn {
      0% { opacity: 0; transform: translateY(16px); }
      100% { opacity: 1; transform: translateY(0); }
    }
    .uploaded-wrap { transform-box: fill-box; transform-origin: center; animation: uploadFloat 3.4s ease-in-out infinite; }
    .halo-ring { stroke-dasharray: 620; animation: ringSweep 3.8s ease-in-out infinite; }
    .caption { animation: captionIn 0.8s 0.3s ease-out both; }
  </style>
  <rect width="${ratio.width}" height="${ratio.height}" fill="${bgColor}" />
  <circle class="halo-ring" cx="${cx}" cy="${cy - 20}" r="190" fill="none" stroke="${secondary}" stroke-width="4" />
  <g class="uploaded-wrap">${embeddedSvg}</g>
  <text class="caption" x="${cx}" y="${ratio.height - 54}" text-anchor="middle" fill="${textColor}" font-size="22" font-family="sans-serif" font-weight="600">${safePrompt}</text>
</svg>`);
  }

  return sanitizeSvgMarkup(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ratio.width} ${ratio.height}">
  <style>
    @keyframes ringDraw {
      0% { stroke-dashoffset: 760; }
      100% { stroke-dashoffset: 0; }
    }
    @keyframes orbitRot {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
    @keyframes cardEnter {
      0% { opacity: 0; transform: translateY(20px) scale(0.95); }
      100% { opacity: 1; transform: translateY(0) scale(1); }
    }
    @keyframes barWave {
      0%, 100% { transform: scaleY(0.55); }
      50% { transform: scaleY(1); }
    }
    .hero-ring { stroke-dasharray: 760; animation: ringDraw 1.6s cubic-bezier(0.22, 1, 0.36, 1) both; }
    .orbit-group { transform-box: fill-box; transform-origin: center; animation: orbitRot 9s linear infinite; }
    .title-card { transform-box: fill-box; transform-origin: center; animation: cardEnter 0.8s 0.4s ease-out both; }
    .bar-a { transform-box: fill-box; transform-origin: bottom center; animation: barWave 1.6s 0s ease-in-out infinite; }
    .bar-b { transform-box: fill-box; transform-origin: bottom center; animation: barWave 1.6s 0.3s ease-in-out infinite; }
    .bar-c { transform-box: fill-box; transform-origin: bottom center; animation: barWave 1.6s 0.6s ease-in-out infinite; }
  </style>
  <rect width="${ratio.width}" height="${ratio.height}" fill="${bgColor}" />
  <circle class="hero-ring" cx="${cx}" cy="${cy - 45}" r="145" fill="none" stroke="${primary}" stroke-width="5" />
  <g class="orbit-group">
    <circle cx="${cx}" cy="${cy - 45}" r="185" fill="none" stroke="${secondary}" stroke-width="2" stroke-dasharray="14 10" opacity="0.65" />
    <circle cx="${cx + 185}" cy="${cy - 45}" r="9" fill="${secondary}" />
    <circle cx="${cx - 185}" cy="${cy - 45}" r="7" fill="${primary}" />
  </g>
  <g>
    <rect class="bar-a" x="${cx - 52}" y="${cy - 92}" width="24" height="90" rx="8" fill="${primary}" />
    <rect class="bar-b" x="${cx - 12}" y="${cy - 115}" width="24" height="113" rx="8" fill="${secondary}" />
    <rect class="bar-c" x="${cx + 28}" y="${cy - 78}" width="24" height="76" rx="8" fill="${textColor}" opacity="0.85" />
  </g>
  <g class="title-card">
    <rect x="${cx - 260}" y="${cy + 145}" width="520" height="74" rx="16" fill="rgba(255,255,255,0.06)" stroke="${primary}" stroke-width="1.5" />
    <text x="${cx}" y="${cy + 190}" text-anchor="middle" fill="${textColor}" font-size="26" font-family="sans-serif" font-weight="700">${safePrompt}</text>
  </g>
</svg>`);
};

export const generateDemoMultiScenes = (
  prompt: string,
  aspectRatio: AspectRatioType,
  stylePreset: StylePresetIdType,
  sceneCount: number,
): { title: string; summary: string; scenes: ISceneItem[] } => {
  const ratio = getAspectRatioSpec(aspectRatio);
  const preset = getStylePresetById(stylePreset);
  const [bgColor, primary, secondary, textColor] = preset.palette;
  const cx = Math.round(ratio.width / 2);
  const cy = Math.round(ratio.height / 2);
  const cleanTopic = prompt.trim().slice(0, 26) || '智能主题解说';
  const safeTopic = escapeXml(cleanTopic);

  const stageTemplates: Array<{
    badge: string;
    heading: string;
    subtitle: string;
    transition: SceneTransitionType;
  }> = [
    {
      badge: 'SCENE 01 · CONCEPT',
      heading: `${safeTopic}：核心背景`,
      subtitle: `首先，我们拆解「${cleanTopic}」所面临的关键挑战与核心脉络。`,
      transition: 'fade',
    },
    {
      badge: 'SCENE 02 · MECHANISM',
      heading: '关键机制与动态流转',
      subtitle: '接下来，核心模块通过协同联动完成信息提炼与实时响应。',
      transition: 'slide-left',
    },
    {
      badge: 'SCENE 03 · RESULT',
      heading: '效果跃升与落地价值',
      subtitle: '最终，整套流程将复杂度大幅降低，让成果清晰直观呈现。',
      transition: 'zoom',
    },
    {
      badge: 'SCENE 04 · SUMMARY',
      heading: '关键结论回顾',
      subtitle: '把握以上三个核心阶段，即可快速掌握完整运作逻辑。',
      transition: 'fade',
    },
    {
      badge: 'SCENE 05 · NEXT',
      heading: '立即开启下一步实践',
      subtitle: '现在就可以在工作台中继续微调分镜细节并导出高清视频。',
      transition: 'fade',
    },
  ];

  const clampedCount = Math.max(2, Math.min(5, sceneCount));
  const scenes: ISceneItem[] = stageTemplates.slice(0, clampedCount).map((tpl, index) => {
    const svgMarkup =
      sanitizeSvgMarkup(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ratio.width} ${ratio.height}">
  <style>
    @keyframes enterBlock {
      0% { opacity: 0; transform: translateY(22px); }
      100% { opacity: 1; transform: translateY(0); }
    }
    @keyframes lineProgress {
      0% { stroke-dashoffset: 520; }
      100% { stroke-dashoffset: 0; }
    }
    @keyframes nodePulse {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.12); }
    }
    .hdr { animation: enterBlock 0.65s ease-out both; }
    .card { animation: enterBlock 0.7s 0.35s ease-out both; }
    .connector { stroke-dasharray: 520; animation: lineProgress 1.2s 0.6s ease-out both; }
    .accent-orb { transform-box: fill-box; transform-origin: center; animation: nodePulse 2.2s ease-in-out infinite; }
  </style>
  <rect width="${ratio.width}" height="${ratio.height}" fill="${bgColor}" />
  <g class="hdr">
    <rect x="84" y="68" width="230" height="34" rx="17" fill="rgba(255,255,255,0.08)" stroke="${primary}" stroke-width="1.5" />
    <text x="199" y="90" text-anchor="middle" fill="${secondary}" font-size="14" font-family="monospace" font-weight="700">${tpl.badge}</text>
    <text x="84" y="152" fill="${textColor}" font-size="40" font-family="sans-serif" font-weight="700">${tpl.heading}</text>
  </g>
  <path class="connector" d="M ${cx - 260} ${cy + 20} C ${cx - 100} ${cy - 90}, ${cx + 100} ${cy + 110}, ${cx + 260} ${cy + 20}" fill="none" stroke="${secondary}" stroke-width="5" stroke-linecap="round" />
  <g class="card">
    <rect x="${cx - 320}" y="${cy - 70}" width="210" height="170" rx="18" fill="rgba(255,255,255,0.06)" stroke="${primary}" stroke-width="2" />
    <text x="${cx - 215}" y="${cy + 16}" text-anchor="middle" fill="${textColor}" font-size="22" font-weight="700">阶段 ${index + 1}</text>
    <circle class="accent-orb" cx="${cx}" cy="${cy + 15}" r="42" fill="${primary}" opacity="0.9" />
    <text x="${cx}" y="${cy + 23}" text-anchor="middle" fill="${textColor}" font-size="22" font-weight="800">${index + 1}/${clampedCount}</text>
    <rect x="${cx + 110}" y="${cy - 70}" width="210" height="170" rx="18" fill="rgba(255,255,255,0.06)" stroke="${secondary}" stroke-width="2" />
    <text x="${cx + 215}" y="${cy + 16}" text-anchor="middle" fill="${textColor}" font-size="22" font-weight="700">${escapeXml(preset.name)}</text>
  </g>
</svg>`);

    return {
      id: `scene-demo-${Date.now()}-${index + 1}`,
      title: `0${index + 1} · ${tpl.heading}`,
      durationMs: 4200,
      transition: tpl.transition,
      subtitle: tpl.subtitle,
      svgMarkup,
      stylePreset,
    };
  });

  return {
    title: cleanTopic,
    summary: `已通过内置演示引擎生成 ${scenes.length} 幕分镜（配置 OpenAI / Claude / Gemini API Key 后可解锁完整大模型创作）。`,
    scenes,
  };
};
