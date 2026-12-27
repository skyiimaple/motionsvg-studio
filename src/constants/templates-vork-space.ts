import type { IShowcaseTemplate } from '@/types/animation';

export const VORK_SPACE_BACKDROP_TEMPLATE: IShowcaseTemplate = {
  id: 'vork-space-collab-backdrop',
  title: 'Vork Space 多人协作空间背景',
  description:
    '微距点阵画布、暖橙与天蓝呼吸光晕、悬浮等轴六边形立体空间、双向 CRDT 同步流光轨道与三枚游动协作者光标，适合作为 SaaS 登录页与协作产品首屏动态背景。',
  prompt:
    '制作一张 16:9 现代 SaaS 协作空间全屏动态背景 SVG：深海 slate 底色叠加微距点阵与暖橙/天蓝呼吸光晕，两条贝塞尔曲线以虚线流光双向流动，左右两侧悬浮等轴六边形空间与协同文档/频道消息卡片剪影，三枚带姓名标签的彩色协同光标（产品设计、实时同步、协作编辑）沿柔和轨迹持续游动。',
  category: 'product',
  mode: 'svg',
  aspectRatio: '16:9',
  background: 'dark-grid',
  stylePreset: 'cursor-demo',
  tags: ['单 SVG 动效', '协作背景', 'Vork 生态'],
  scenes: [
    {
      id: 'scene-vork-space-backdrop-1',
      title: '多人实时协作空间动态背景',
      durationMs: 8000,
      transition: 'fade',
      subtitle: '',
      stylePreset: 'cursor-demo',
      svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" fill="none">
  <style>
    @keyframes vsGlowDrift {
      0%, 100% { transform: translate(0, 0) scale(1); opacity: 0.88; }
      50% { transform: translate(22px, -16px) scale(1.08); opacity: 1; }
    }
    @keyframes vsStreamRun {
      to { stroke-dashoffset: -436; }
    }
    @keyframes vsFloatY {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-12px); }
    }
    @keyframes vsFloatCard {
      0%, 100% { transform: translate(0, 0); }
      50% { transform: translate(6px, -9px); }
    }
    @keyframes vsNodeBeat {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.22); }
    }
    @keyframes vsNodeRipple {
      0% { transform: scale(0.55); opacity: 0.72; }
      100% { transform: scale(1.85); opacity: 0; }
    }
    @keyframes vsCursorRoamA {
      0%, 100% { transform: translate(0, 0); }
      32% { transform: translate(38px, -24px); }
      68% { transform: translate(16px, 20px); }
    }
    @keyframes vsCursorRoamB {
      0%, 100% { transform: translate(0, 0); }
      35% { transform: translate(-34px, 20px); }
      70% { transform: translate(22px, -16px); }
    }
    @keyframes vsCursorRoamC {
      0%, 100% { transform: translate(0, 0); }
      40% { transform: translate(28px, -20px); }
      75% { transform: translate(-20px, -8px); }
    }
    @keyframes vsLogoSync {
      to { stroke-dashoffset: -12; }
    }
    .vs-glow-a { transform-origin: 240px 180px; animation: vsGlowDrift 14s ease-in-out infinite; }
    .vs-glow-b { transform-origin: 1050px 560px; animation: vsGlowDrift 17s ease-in-out 2s infinite reverse; }
    .vs-stream-a { stroke-dasharray: 28 190; animation: vsStreamRun 9s linear infinite; }
    .vs-stream-b { stroke-dasharray: 22 210; animation: vsStreamRun 11.5s linear infinite reverse; }
    .vs-float-slow { animation: vsFloatY 10s ease-in-out infinite; }
    .vs-float-med { animation: vsFloatY 12s ease-in-out 1.8s infinite reverse; }
    .vs-card-left { animation: vsFloatCard 11s ease-in-out 0.6s infinite; }
    .vs-card-right { animation: vsFloatCard 13s ease-in-out 2.2s infinite reverse; }
    .vs-node-pulse { transform-box: fill-box; transform-origin: center; animation: vsNodeBeat 3s ease-in-out infinite; }
    .vs-node-delay { animation-delay: 1.2s; }
    .vs-node-ring { transform-box: fill-box; transform-origin: center; animation: vsNodeRipple 3s ease-out infinite; }
    .vs-cursor-a { animation: vsCursorRoamA 13s ease-in-out infinite; }
    .vs-cursor-b { animation: vsCursorRoamB 15s ease-in-out 1.5s infinite; }
    .vs-cursor-c { animation: vsCursorRoamC 14s ease-in-out 3s infinite; }
    .vs-logo-sync { stroke-dasharray: 3 3; animation: vsLogoSync 2.2s linear infinite; }
  </style>
  <defs>
    <linearGradient id="vsCanvasBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0b1120" />
      <stop offset="55%" stop-color="#0f172a" />
      <stop offset="100%" stop-color="#0b1324" />
    </linearGradient>
    <pattern id="vsGridDots" width="32" height="32" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1.1" fill="#94a3b8" fill-opacity="0.2" />
    </pattern>
    <radialGradient id="vsGlowAccent" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#f97316" stop-opacity="0.22" />
      <stop offset="60%" stop-color="#f97316" stop-opacity="0.06" />
      <stop offset="100%" stop-color="#f97316" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="vsGlowInfo" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#0ea5e9" stop-opacity="0.2" />
      <stop offset="60%" stop-color="#0ea5e9" stop-opacity="0.05" />
      <stop offset="100%" stop-color="#0ea5e9" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="vsStreamGradA" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#f97316" stop-opacity="0.12" />
      <stop offset="50%" stop-color="#f97316" stop-opacity="0.8" />
      <stop offset="100%" stop-color="#38bdf8" stop-opacity="0.12" />
    </linearGradient>
    <linearGradient id="vsStreamGradB" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.1" />
      <stop offset="50%" stop-color="#38bdf8" stop-opacity="0.75" />
      <stop offset="100%" stop-color="#f97316" stop-opacity="0.12" />
    </linearGradient>
  </defs>

  <g id="layer-backdrop">
    <rect width="1280" height="720" fill="url(#vsCanvasBg)" />
    <rect width="1280" height="720" fill="url(#vsGridDots)" />
    <circle class="vs-glow-a" cx="240" cy="180" r="320" fill="url(#vsGlowAccent)" />
    <circle class="vs-glow-b" cx="1050" cy="560" r="340" fill="url(#vsGlowInfo)" />
  </g>

  <g id="layer-sync-streams">
    <path d="M-40 210 C 230 120, 380 340, 640 280 C 900 220, 1050 110, 1320 195" stroke="#334155" stroke-opacity="0.65" stroke-width="1.2" />
    <path class="vs-stream-a" d="M-40 210 C 230 120, 380 340, 640 280 C 900 220, 1050 110, 1320 195" stroke="url(#vsStreamGradA)" stroke-width="2.2" stroke-linecap="round" />
    <path d="M-30 545 C 250 450, 410 615, 655 515 C 900 415, 1060 580, 1320 490" stroke="#334155" stroke-opacity="0.6" stroke-width="1.2" />
    <path class="vs-stream-b" d="M-30 545 C 250 450, 410 615, 655 515 C 900 415, 1060 580, 1320 490" stroke="url(#vsStreamGradB)" stroke-width="2.2" stroke-linecap="round" />
  </g>

  <g id="layer-space-hex-left" class="vs-float-slow">
    <g transform="translate(110 130)">
      <path d="M74 0L138 37V111L74 148L10 111V37L74 0Z" fill="#1e293b" fill-opacity="0.58" stroke="#f97316" stroke-opacity="0.45" stroke-width="1.5" stroke-linejoin="round" />
      <path d="M74 0V74M10 37L74 74M138 37L74 74" stroke="#f97316" stroke-opacity="0.22" stroke-width="1.1" />
      <circle class="vs-node-pulse" cx="74" cy="74" r="4.8" fill="#f97316" />
      <circle class="vs-node-ring" cx="74" cy="74" r="11" stroke="#f97316" stroke-width="1.3" />
    </g>
  </g>

  <g id="layer-space-hex-right" class="vs-float-med">
    <g transform="translate(1005 95)">
      <path d="M64 0L119.4 32V96L64 128L8.6 96V32L64 0Z" fill="#1e293b" fill-opacity="0.55" stroke="#38bdf8" stroke-opacity="0.45" stroke-width="1.5" stroke-linejoin="round" />
      <path d="M64 0V64M8.6 32L64 64M119.4 32L64 64" stroke="#38bdf8" stroke-opacity="0.22" stroke-width="1.1" />
      <circle class="vs-node-pulse vs-node-delay" cx="64" cy="64" r="4.5" fill="#38bdf8" />
    </g>
  </g>

  <g id="layer-doc-card" class="vs-card-left">
    <g transform="translate(96 470)">
      <rect width="192" height="108" rx="14" fill="#111827" fill-opacity="0.78" stroke="#334155" stroke-width="1.3" />
      <circle cx="22" cy="24" r="5" fill="#f97316" />
      <rect x="36" y="20" width="76" height="8" rx="4" fill="#94a3b8" fill-opacity="0.45" />
      <rect x="18" y="45" width="148" height="7" rx="3.5" fill="#94a3b8" fill-opacity="0.26" />
      <rect x="18" y="61" width="120" height="7" rx="3.5" fill="#94a3b8" fill-opacity="0.2" />
      <rect x="18" y="77" width="88" height="7" rx="3.5" fill="#f97316" fill-opacity="0.38" />
    </g>
  </g>

  <g id="layer-channel-card" class="vs-card-right">
    <g transform="translate(982 462)">
      <rect width="202" height="112" rx="14" fill="#111827" fill-opacity="0.78" stroke="#334155" stroke-width="1.3" />
      <circle cx="26" cy="30" r="8" fill="#0ea5e9" fill-opacity="0.25" stroke="#38bdf8" stroke-width="1.3" />
      <rect x="44" y="22" width="110" height="7" rx="3.5" fill="#94a3b8" fill-opacity="0.36" />
      <rect x="44" y="35" width="76" height="6" rx="3" fill="#94a3b8" fill-opacity="0.2" />
      <circle cx="26" cy="74" r="8" fill="#f97316" fill-opacity="0.25" stroke="#f97316" stroke-width="1.3" />
      <rect x="44" y="66" width="132" height="7" rx="3.5" fill="#94a3b8" fill-opacity="0.34" />
      <rect x="44" y="79" width="94" height="6" rx="3" fill="#38bdf8" fill-opacity="0.34" />
    </g>
  </g>

  <g id="layer-center-emblem" transform="translate(568 250)">
    <path d="M72 8L127.4 40V104L72 136L16.6 104V40L72 8Z" fill="#f97316" fill-opacity="0.12" stroke="#f97316" stroke-opacity="0.55" stroke-width="2" stroke-linejoin="round" />
    <path d="M72 8V44M16.6 40L48 58M127.4 40L96 58" stroke="#f97316" stroke-opacity="0.24" stroke-width="1.4" stroke-linecap="round" />
    <path class="vs-logo-sync" d="M49 54H95" stroke="#38bdf8" stroke-opacity="0.65" stroke-width="2" stroke-linecap="round" />
    <path d="M42 54L72 104" stroke="#f97316" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round" />
    <path d="M102 54L72 104" stroke="#38bdf8" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round" />
    <circle cx="42" cy="54" r="5.5" fill="#f97316" stroke="#0f172a" stroke-width="2" />
    <circle cx="102" cy="54" r="5.5" fill="#38bdf8" stroke="#0f172a" stroke-width="2" />
    <circle cx="72" cy="104" r="5.2" fill="#0f172a" stroke="#f97316" stroke-width="2.8" />
    <text x="72" y="176" text-anchor="middle" fill="#f8fafc" font-size="24" font-weight="700" font-family="sans-serif" letter-spacing="0.5">Vork Space</text>
    <text x="72" y="202" text-anchor="middle" fill="#94a3b8" font-size="13" font-family="monospace">LOCAL-FIRST · CRDT · REALTIME CURSORS</text>
  </g>

  <g id="layer-cursor-design" class="vs-cursor-a">
    <g transform="translate(292 332)">
      <path d="M0 0L4.8 16.4L8.6 10.6L15.2 9.2L0 0Z" fill="#f97316" stroke="#0f172a" stroke-width="1.4" stroke-linejoin="round" />
      <rect x="13" y="12" width="58" height="22" rx="11" fill="#f97316" />
      <text x="42" y="26.5" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="600" font-family="sans-serif">产品设计</text>
    </g>
  </g>

  <g id="layer-cursor-sync" class="vs-cursor-b">
    <g transform="translate(918 286)">
      <path d="M0 0L4.8 16.4L8.6 10.6L15.2 9.2L0 0Z" fill="#0ea5e9" stroke="#0f172a" stroke-width="1.4" stroke-linejoin="round" />
      <rect x="13" y="12" width="58" height="22" rx="11" fill="#0ea5e9" />
      <text x="42" y="26.5" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="600" font-family="sans-serif">实时同步</text>
    </g>
  </g>

  <g id="layer-cursor-edit" class="vs-cursor-c">
    <g transform="translate(882 542)">
      <path d="M0 0L4.8 16.4L8.6 10.6L15.2 9.2L0 0Z" fill="#10b981" stroke="#0f172a" stroke-width="1.4" stroke-linejoin="round" />
      <rect x="13" y="12" width="58" height="22" rx="11" fill="#10b981" />
      <text x="42" y="26.5" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="600" font-family="sans-serif">协作编辑</text>
    </g>
  </g>
</svg>`,
    },
  ],
};
