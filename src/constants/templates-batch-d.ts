import type { IShowcaseTemplate } from '@/types/animation';

export const BATCH_D_TEMPLATES: IShowcaseTemplate[] = [
  {
    id: 'retro-arcade-breakout',
    title: '复古像素游戏：打砖块街机演示',
    description: '参考视频 SVG 小游戏风：8-BIT 霓虹边框 + 彩色砖块阵列 + 挡板与弹球循环撞击。',
    prompt:
      '复刻视频里的复古像素街机打砖块动画：纯黑背景配青色像素双边框，顶部显示 SCORE 0280 与三颗红心生命值，上方排列红/橙/黄/绿/青五层发光砖块，底部霓虹挡板左右滑动，白色像素弹球持续斜向反弹。',
    category: 'brand',
    mode: 'svg',
    aspectRatio: '16:9',
    background: 'midnight',
    stylePreset: 'neon-cyber',
    tags: ['SVG 小游戏', '复古像素', '打砖块'],
    scenes: [
      {
        id: 'scene-game-1',
        title: '8-BIT 打砖块演示',
        durationMs: 5500,
        transition: 'fade',
        subtitle: '',
        stylePreset: 'neon-cyber',
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes paddleMove {
      0%, 100% { transform: translateX(-140px); }
      50% { transform: translateX(140px); }
    }
    @keyframes ballBounce {
      0% { transform: translate(0px, 0px); }
      25% { transform: translate(-180px, -210px); }
      50% { transform: translate(-40px, -310px); }
      75% { transform: translate(160px, -160px); }
      100% { transform: translate(0px, 0px); }
    }
    @keyframes blinkBrick {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.35; }
    }
    .paddle { animation: paddleMove 3.2s ease-in-out infinite; }
    .ball { animation: ballBounce 3.2s linear infinite; }
    .hit { animation: blinkBrick 1.1s ease-in-out infinite; }
  </style>
  <rect width="1280" height="720" fill="#06070d" />
  <rect x="64" y="42" width="1152" height="636" rx="14" fill="#0a0e1a" stroke="#22d3ee" stroke-width="4" />
  <text x="106" y="96" fill="#22d3ee" font-size="24" font-family="monospace" font-weight="800">SCORE 0280</text>
  <text x="640" y="96" text-anchor="middle" fill="#f8fafc" font-size="28" font-family="monospace" font-weight="900">VIBRANT BREAKOUT</text>
  <text x="1174" y="96" text-anchor="end" fill="#f43f5e" font-size="24" font-family="monospace" font-weight="800">♥♥♥</text>
  <g>
    <rect x="130" y="138" width="112" height="32" rx="4" fill="#f43f5e" />
    <rect x="256" y="138" width="112" height="32" rx="4" fill="#f43f5e" />
    <rect x="382" y="138" width="112" height="32" rx="4" fill="#f43f5e" />
    <rect x="508" y="138" width="112" height="32" rx="4" fill="#f43f5e" />
    <rect x="634" y="138" width="112" height="32" rx="4" fill="#f43f5e" />
    <rect x="760" y="138" width="112" height="32" rx="4" fill="#f43f5e" />
    <rect x="886" y="138" width="112" height="32" rx="4" fill="#f43f5e" />
    <rect x="1012" y="138" width="112" height="32" rx="4" fill="#f43f5e" />
    <rect x="130" y="182" width="112" height="32" rx="4" fill="#f97316" />
    <rect x="256" y="182" width="112" height="32" rx="4" fill="#f97316" />
    <rect class="hit" x="382" y="182" width="112" height="32" rx="4" fill="#f97316" />
    <rect x="634" y="182" width="112" height="32" rx="4" fill="#f97316" />
    <rect x="760" y="182" width="112" height="32" rx="4" fill="#f97316" />
    <rect x="886" y="182" width="112" height="32" rx="4" fill="#f97316" />
    <rect x="1012" y="182" width="112" height="32" rx="4" fill="#f97316" />
    <rect x="130" y="226" width="112" height="32" rx="4" fill="#fde047" />
    <rect x="256" y="226" width="112" height="32" rx="4" fill="#fde047" />
    <rect x="382" y="226" width="112" height="32" rx="4" fill="#fde047" />
    <rect x="508" y="226" width="112" height="32" rx="4" fill="#fde047" />
    <rect x="760" y="226" width="112" height="32" rx="4" fill="#fde047" />
    <rect x="886" y="226" width="112" height="32" rx="4" fill="#fde047" />
    <rect x="1012" y="226" width="112" height="32" rx="4" fill="#fde047" />
    <rect x="130" y="270" width="112" height="32" rx="4" fill="#34d399" />
    <rect x="256" y="270" width="112" height="32" rx="4" fill="#34d399" />
    <rect x="508" y="270" width="112" height="32" rx="4" fill="#34d399" />
    <rect x="634" y="270" width="112" height="32" rx="4" fill="#34d399" />
    <rect x="886" y="270" width="112" height="32" rx="4" fill="#34d399" />
    <rect x="1012" y="270" width="112" height="32" rx="4" fill="#34d399" />
  </g>
  <circle class="ball" cx="640" cy="575" r="14" fill="#ffffff" />
  <rect class="paddle" x="540" y="608" width="200" height="24" rx="12" fill="#22d3ee" />
</svg>`,
      },
    ],
  },
  {
    id: 'ai-spectrum-prism',
    title: 'AI 光谱讲解：多模态向量棱镜拆解',
    description: '参考视频 AI 光谱讲解风：纯黑背景 + 发光棱镜折射 + 五色语义光谱束展开。',
    prompt:
      '复刻深邃黑曜石 AI 光谱讲解动画风格：左侧一束暖白混合输入光束射向中央玻璃三角形「多模态引擎」，经过折射后向右侧展开红/橙/黄/青/紫五道发光语义向量束，分别标注文本、代码、图像、语音、视频模态。',
    category: 'tech',
    mode: 'svg',
    aspectRatio: '16:9',
    background: 'midnight',
    stylePreset: 'neon-cyber',
    tags: ['AI 光谱', '多模态', '折射光束'],
    scenes: [
      {
        id: 'scene-spec-1',
        title: 'AI 多模态光谱棱镜',
        durationMs: 5500,
        transition: 'fade',
        subtitle: '',
        stylePreset: 'neon-cyber',
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes beamShoot {
      0% { stroke-dashoffset: 560; opacity: 0.35; }
      100% { stroke-dashoffset: 0; opacity: 1; }
    }
    @keyframes prismGlow {
      0%, 100% { opacity: 0.8; }
      50% { opacity: 1; }
    }
    .ray { stroke-dasharray: 560; animation: beamShoot 1.6s ease-out both; }
    .prism { animation: prismGlow 3s ease-in-out infinite; }
  </style>
  <rect width="1280" height="720" fill="#06070c" />
  <text x="84" y="92" fill="#fb923c" font-size="14" font-family="monospace" font-weight="700">MULTIMODAL SPECTRUM</text>
  <text x="84" y="138" fill="#f8fafc" font-size="38" font-weight="800">AI 光谱：统一语义空间折射</text>
  <line class="ray" x1="84" y1="395" x2="500" y2="395" stroke="#fef3c7" stroke-width="10" stroke-linecap="round" />
  <text x="120" y="366" fill="#fde68a" font-size="18" font-weight="700">自然语言复合指令</text>
  <g stroke-width="8" stroke-linecap="round">
    <line class="ray" x1="560" y1="395" x2="1020" y2="230" stroke="#f43f5e" />
    <line class="ray" x1="560" y1="395" x2="1020" y2="312" stroke="#f97316" />
    <line class="ray" x1="560" y1="395" x2="1020" y2="395" stroke="#fde047" />
    <line class="ray" x1="560" y1="395" x2="1020" y2="478" stroke="#22d3ee" />
    <line class="ray" x1="560" y1="395" x2="1020" y2="560" stroke="#a855f7" />
  </g>
  <polygon class="prism" points="520,210 380,530 660,530" fill="rgba(255,255,255,0.08)" stroke="#f8fafc" stroke-width="4" stroke-linejoin="round" />
  <text x="520" y="458" text-anchor="middle" fill="#f8fafc" font-size="22" font-weight="800">AI 核心</text>
  <g font-size="20" font-weight="700">
    <text x="1044" y="238" fill="#fda4af">文本语义 Text</text>
    <text x="1044" y="320" fill="#fdba74">矢量代码 SVG</text>
    <text x="1044" y="403" fill="#fef08a">关键帧节奏 Motion</text>
    <text x="1044" y="486" fill="#67e8f9">空间布局 Layout</text>
    <text x="1044" y="568" fill="#d8b4fe">语音字幕 Audio</text>
  </g>
</svg>`,
      },
    ],
  },
  {
    id: 'starry-night-moon',
    title: '星夜光影：新月湖面与流星轨迹',
    description: '参考视频历史纪录片/星夜光影风：深靛蓝夜空、闪烁星辰、流星划过与湖面月光倒影。',
    prompt:
      '复刻视频里的星夜光影氛围动画：深靛蓝渐层夜空点缀柔和闪烁的群星，左上角暖黄色弯月倒映在静谧深蓝湖面形成波光粼粼的水平条纹，右上角一条流星拖尾斜向划过，剪影松树林沿远岸排开。',
    category: 'brand',
    mode: 'svg',
    aspectRatio: '16:9',
    background: 'midnight',
    stylePreset: 'chalkboard-lesson',
    tags: ['星夜光影', '氛围片头', '纪录片'],
    scenes: [
      {
        id: 'scene-star-1',
        title: '星夜湖面与流星',
        durationMs: 6500,
        transition: 'fade',
        subtitle: '',
        stylePreset: 'chalkboard-lesson',
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes twinkle {
      0%, 100% { opacity: 0.35; }
      50% { opacity: 1; }
    }
    @keyframes shootStar {
      0% { transform: translate(0, 0); opacity: 0; }
      20% { opacity: 1; }
      75% { transform: translate(-260px, 140px); opacity: 0; }
      100% { transform: translate(-260px, 140px); opacity: 0; }
    }
    @keyframes rippleGlow {
      0%, 100% { transform: scaleX(0.92); opacity: 0.55; }
      50% { transform: scaleX(1.08); opacity: 0.95; }
    }
    .st1 { animation: twinkle 2.4s ease-in-out infinite; }
    .st2 { animation: twinkle 3.1s 0.7s ease-in-out infinite; }
    .meteor { animation: shootStar 4.2s ease-out infinite; }
    .refl { transform-box: fill-box; transform-origin: center; animation: rippleGlow 3s ease-in-out infinite; }
  </style>
  <defs>
    <linearGradient id="nightSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#050814" />
      <stop offset="65%" stop-color="#0f1f40" />
      <stop offset="100%" stop-color="#1e3a5f" />
    </linearGradient>
    <linearGradient id="lakeBg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#102542" />
      <stop offset="100%" stop-color="#050912" />
    </linearGradient>
  </defs>
  <rect width="1280" height="470" fill="url(#nightSky)" />
  <rect y="470" width="1280" height="250" fill="url(#lakeBg)" />
  <g fill="#ffffff">
    <circle class="st1" cx="160" cy="110" r="2.5" />
    <circle class="st2" cx="290" cy="180" r="3" />
    <circle class="st1" cx="470" cy="86" r="2" />
    <circle class="st2" cx="620" cy="146" r="3" />
    <circle class="st1" cx="790" cy="94" r="2.5" />
    <circle class="st2" cx="980" cy="134" r="2.5" />
    <circle class="st1" cx="1140" cy="190" r="3" />
  </g>
  <g class="meteor">
    <line x1="1060" y1="90" x2="980" y2="134" stroke="#fef08a" stroke-width="3.5" stroke-linecap="round" />
    <circle cx="980" cy="134" r="4" fill="#ffffff" />
  </g>
  <circle cx="290" cy="176" r="56" fill="#fef08a" />
  <circle cx="312" cy="166" r="50" fill="#0d1b36" />
  <path d="M 0 470 Q 160 410 340 448 T 700 426 T 1060 455 L 1280 430 L 1280 470 Z" fill="#07101f" />
  <g class="refl" fill="#fef08a">
    <rect x="235" y="496" width="110" height="6" rx="3" opacity="0.65" />
    <rect x="210" y="520" width="160" height="5" rx="2.5" opacity="0.5" />
    <rect x="248" y="544" width="84" height="5" rx="2.5" opacity="0.38" />
    <rect x="224" y="570" width="132" height="4" rx="2" opacity="0.28" />
  </g>
  <text x="980" y="580" text-anchor="middle" fill="#f8fafc" font-size="36" font-family="serif" font-weight="700" letter-spacing="6">星河入梦</text>
  <text x="980" y="618" text-anchor="middle" fill="#94a3b8" font-size="15" font-family="monospace" letter-spacing="4">DOCUMENTARY NIGHT CHAPTER</text>
</svg>`,
      },
    ],
  },
  {
    id: 'retro-film-vlog-title',
    title: '复古胶片 Vlog：取景框与时间码开场',
    description: '参考视频复古胶片 Vlog 风：暖棕旧电影色调 + REC 红点闪烁 + 胶片齿孔边框。',
    prompt:
      '复刻复古胶片 Vlog 片头动画：温暖怀旧焦糖棕底色，上下两侧排列深黑电影胶片齿孔边框，中央白色细线取景框四角与十字准星，左上角闪烁红点「REC」，中央优雅衬线大字「那年夏天」，底部滚动电影时间码 00:01:24:08。',
    category: 'brand',
    mode: 'svg',
    aspectRatio: '16:9',
    background: 'midnight',
    stylePreset: 'editorial-diagram',
    tags: ['复古胶片', 'Vlog 片头', '电影感'],
    scenes: [
      {
        id: 'scene-film-1',
        title: '复古胶片取景框',
        durationMs: 5000,
        transition: 'fade',
        subtitle: '',
        stylePreset: 'editorial-diagram',
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes recBlink {
      0%, 48% { opacity: 1; }
      52%, 100% { opacity: 0.2; }
    }
    @keyframes frameBreath {
      0%, 100% { opacity: 0.88; }
      50% { opacity: 1; }
    }
    .rec-dot { animation: recBlink 1.2s infinite; }
    .hero-copy { animation: frameBreath 3.5s ease-in-out infinite; }
  </style>
  <defs>
    <radialGradient id="filmBg" cx="50%" cy="50%" r="72%">
      <stop offset="0%" stop-color="#4e3629" />
      <stop offset="100%" stop-color="#17100c" />
    </radialGradient>
  </defs>
  <rect width="1280" height="720" fill="url(#filmBg)" />
  <rect width="1280" height="58" fill="#0d0907" />
  <rect y="662" width="1280" height="58" fill="#0d0907" />
  <g fill="#2b211c">
    <rect x="44" y="14" width="52" height="30" rx="5" /><rect x="148" y="14" width="52" height="30" rx="5" />
    <rect x="252" y="14" width="52" height="30" rx="5" /><rect x="356" y="14" width="52" height="30" rx="5" />
    <rect x="460" y="14" width="52" height="30" rx="5" /><rect x="564" y="14" width="52" height="30" rx="5" />
    <rect x="668" y="14" width="52" height="30" rx="5" /><rect x="772" y="14" width="52" height="30" rx="5" />
    <rect x="876" y="14" width="52" height="30" rx="5" /><rect x="980" y="14" width="52" height="30" rx="5" />
    <rect x="1084" y="14" width="52" height="30" rx="5" /><rect x="1188" y="14" width="52" height="30" rx="5" />
    <rect x="44" y="676" width="52" height="30" rx="5" /><rect x="148" y="676" width="52" height="30" rx="5" />
    <rect x="252" y="676" width="52" height="30" rx="5" /><rect x="356" y="676" width="52" height="30" rx="5" />
    <rect x="460" y="676" width="52" height="30" rx="5" /><rect x="564" y="676" width="52" height="30" rx="5" />
    <rect x="668" y="676" width="52" height="30" rx="5" /><rect x="772" y="676" width="52" height="30" rx="5" />
    <rect x="876" y="676" width="52" height="30" rx="5" /><rect x="980" y="676" width="52" height="30" rx="5" />
    <rect x="1084" y="676" width="52" height="30" rx="5" /><rect x="1188" y="676" width="52" height="30" rx="5" />
  </g>
  <g stroke="rgba(255,248,231,0.75)" stroke-width="3" fill="none">
    <path d="M 100 148 L 100 108 L 140 108" />
    <path d="M 1180 148 L 1180 108 L 1140 108" />
    <path d="M 100 572 L 100 612 L 140 612" />
    <path d="M 1180 572 L 1180 612 L 1140 612" />
  </g>
  <circle class="rec-dot" cx="152" cy="144" r="9" fill="#ef4444" />
  <text x="172" y="151" fill="#fef3c7" font-size="20" font-family="monospace" font-weight="700">REC · 24FPS</text>
  <text x="1128" y="151" text-anchor="end" fill="#fde68a" font-size="20" font-family="monospace">ISO 400 · 35MM</text>
  <g class="hero-copy">
    <text x="640" y="346" text-anchor="middle" fill="#fef3c7" font-size="96" font-family="serif" font-weight="800" letter-spacing="12">那年夏天</text>
    <text x="640" y="418" text-anchor="middle" fill="#fdba74" font-size="24" font-family="monospace" letter-spacing="6">SUMMER MEMORIES · FILM ARCHIVE</text>
  </g>
  <text x="640" y="600" text-anchor="middle" fill="#e5d5b7" font-size="20" font-family="monospace">00 : 01 : 24 : 08</text>
</svg>`,
      },
    ],
  },
];
