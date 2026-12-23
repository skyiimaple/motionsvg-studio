import type { IStylePreset, StylePresetIdType } from '@/types/animation';

export const STYLE_PRESETS: IStylePreset[] = [
  {
    id: 'editorial-diagram',
    name: '编辑部架构图',
    badge: 'Diagram',
    description: '高对比几何模块、流动数据连线与清晰层次，适合技术原理解说。',
    palette: ['#0f172a', '#6366f1', '#22d3ee', '#f8fafc'],
    promptGuide:
      'Use crisp rounded cards, directional dashed flow paths with stroke-dashoffset animations, glowing accent nodes, and balanced grid alignment.',
  },
  {
    id: 'minimal-tech',
    name: '极简科技矢量',
    badge: 'Logo / UI',
    description: '线条描边入场、精确几何比例与呼吸微交互，适合 Logo 与加载动画。',
    palette: ['#090d16', '#38bdf8', '#818cf8', '#e2e8f0'],
    promptGuide:
      'Focus on clean geometric linework, stroke-dasharray draw-in animations, subtle orbital motion, and refined cubic-bezier easing.',
  },
  {
    id: 'chalkboard-lesson',
    name: '黑板科普手绘',
    badge: 'Edu',
    description: '深绿/深灰黑板质感，搭配粉笔黄、青绿线条与物理光学/公式注解。',
    palette: ['#13241d', '#fde047', '#86efac', '#f8fafc'],
    promptGuide:
      'Render on a chalkboard-toned canvas (#13241d) with chalk-like light strokes (#fde047, #86efac, #f8fafc), annotated arrows, and progressive reveal.',
  },
  {
    id: 'cursor-demo',
    name: '光标产品演示',
    badge: 'SaaS',
    description: '模拟真实软件界面卡片与高光光标点击路径，适合产品发布与功能引导。',
    palette: ['#111827', '#3b82f6', '#10b981', '#f1f5f9'],
    promptGuide:
      'Draw clean app window mockups, interactive buttons, toast popups, and an animated SVG cursor pointer clicking targets with ripple feedback.',
  },
  {
    id: 'data-journalism',
    name: '数据新闻图表',
    badge: 'Charts',
    description: '柱状图错峰生长、折线趋势描边与高亮指标卡，适合数据故事。',
    palette: ['#0f172a', '#f97316', '#06b6d4', '#f8fafc'],
    promptGuide:
      'Animate data bars scaling up with staggered delays, trend curves drawing smoothly left-to-right, and crisp axis labels and callout badges.',
  },
  {
    id: 'comic-motion',
    name: '分镜漫画动效',
    badge: 'Story',
    description: '明快撞色块、分镜框与弹跳节奏，适合品牌故事与趣味科普。',
    palette: ['#1e1b4b', '#f43f5e', '#facc15', '#ffffff'],
    promptGuide:
      'Use bold comic panel borders, energetic scale-pop keyframes, speech-bubble reveals, and vivid contrasting accents.',
  },
  {
    id: 'neon-cyber',
    name: '霓虹赛博脉冲',
    badge: 'Cyber',
    description: '品红与青色双色辉光、扫描线与网格透视，适合 AI 与未来感视觉。',
    palette: ['#070510', '#d946ef', '#22d3ee', '#e0f2fe'],
    promptGuide:
      'Combine deep space backdrop with neon magenta and cyan glowing strokes, pulsing radar rings, and sleek futuristic typography.',
  },
  {
    id: 'marker-sketch',
    name: '马克笔简图',
    badge: 'Sketch',
    description: '暖米色纸张质感搭配粗墨线手绘与橙蓝荧光高亮，适合白板讲解与科普图解。',
    palette: ['#faf6ee', '#f97316', '#0284c7', '#1c1917'],
    promptGuide:
      'Render on warm cream paper (#faf6ee) with hand-drawn ink-black outlines (#1c1917), energetic warm orange (#f97316) and blue (#0284c7) marker highlights, and sequential stroke-dashoffset drawing.',
  },
  {
    id: 'keynote-kinetic',
    name: 'Keynote 大字快闪',
    badge: 'Keynote',
    description: '极简黑曜石底配巨型动态排版、暖橙高亮扫过与节奏缩放，适合发布会与开场片头。',
    palette: ['#090a0f', '#f97316', '#facc15', '#f8fafc'],
    promptGuide:
      'Use an obsidian dark canvas (#090a0f), oversized high-contrast kinetic typography with crisp scale/slide keyframes, warm orange (#f97316) accent bars, and punchy minimalist composition.',
  },
];

export const getStylePresetById = (id: StylePresetIdType): IStylePreset => {
  return STYLE_PRESETS.find((preset) => preset.id === id) ?? STYLE_PRESETS[0];
};
