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

interface ISyncActMeta {
  index: 1 | 2 | 3 | 4;
  shortLabel: string;
  color: string;
  tint: string;
  border: string;
  textDark: string;
  stripSummary: string;
  badges: string[];
}

const SYNC_ACTS: readonly ISyncActMeta[] = [
  {
    index: 1,
    shortLabel: '01 · 冷启动与断线自愈',
    color: '#059669',
    tint: '#ecfdf5',
    border: '#6ee7b7',
    textDark: '#065f46',
    stripSummary: 'connectWorkspace()：先读本地游标与积压队列 → 全量快照落盘 → 秒开渲染并建连 SSE',
    badges: ['GET /snapshot', 'IndexedDB 落盘', 'SSE /events', '退避 1.2s→15s'],
  },
  {
    index: 2,
    shortLabel: '02 · 乐观写与幂等批提交',
    color: '#f97316',
    tint: '#fff7ed',
    border: '#fdba74',
    textDark: '#c2410c',
    stripSummary:
      'flushMutations()：0ms 乐观写本地即刻上屏，180ms 防抖合批携带 mutationId 幂等落库',
    badges: ['0ms 乐观写', '180ms / ≤50条', 'mutationId 幂等', 'retries 上限 10'],
  },
  {
    index: 3,
    shortLabel: '03 · SSE 与双游标拉取',
    color: '#0284c7',
    tint: '#f0f9ff',
    border: '#7dd3fc',
    textDark: '#0369a1',
    stripSummary:
      'pullIncremental()：SSE sync 轻量唤醒对端，双游标扫描增量并以 REMOTE_ORIGIN 防回环',
    badges: ['SSE: sync 唤醒', 'node/doc 双游标', 'limit=200', 'Origin 防回环'],
  },
  {
    index: 4,
    shortLabel: '04 · Awareness 内存旁路',
    color: '#7c3aed',
    tint: '#f5f3ff',
    border: '#c4b5fd',
    textDark: '#5b21b6',
    stripSummary:
      '高频在线态与光标帧直达 SpaceRealtimeService 内存房间，全程绕过 PostgreSQL 零写入压力',
    badges: ['POST /awareness', '纯内存转发', '不落库', '过滤自身 clientId'],
  },
];

function renderSyncActCss(act: 1 | 2 | 3 | 4, color: string): string {
  const pStart = ((act - 1) * 0.25 + 0.02).toFixed(3);
  const pEnd = (act * 0.25).toFixed(3);
  const base = `
    .flow-dash { stroke-dasharray: 8 6; animation: vsSyncDash 1.1s linear infinite; }
    .flow-dash-slow { stroke-dasharray: 6 6; animation: vsSyncDash 1.8s linear infinite; }
    .vs-progress-bar { transform-origin: 0 0; animation: vsSyncProg 6s linear infinite; }
    @keyframes vsSyncDash {
      from { stroke-dashoffset: 28; }
      to { stroke-dashoffset: 0; }
    }
    @keyframes vsSyncProg {
      0% { transform: scaleX(${pStart}); fill: ${color}; }
      100% { transform: scaleX(${pEnd}); fill: ${color}; }
    }
  `;

  if (act === 1) {
    return `${base}
    .p-req { animation: a1Req 6s linear infinite; }
    .p-db { animation: a1Db 6s linear infinite; }
    .p-resp { animation: a1Resp 6s linear infinite; }
    .p-ui { animation: a1Ui 6s linear infinite; }
    .p-sse { animation: a1Sse 6s linear infinite; }
    @keyframes a1Req {
      0% { opacity: 1; transform: translate(272px, 424px); }
      14% { opacity: 1; transform: translate(388px, 424px); }
      28% { opacity: 1; transform: translate(388px, 232px); }
      38% { opacity: 1; transform: translate(504px, 232px); }
      44%, 100% { opacity: 0; transform: translate(504px, 232px); }
    }
    @keyframes a1Db {
      0%, 34% { opacity: 0; transform: translate(638px, 340px); }
      38% { opacity: 1; transform: translate(638px, 340px); }
      46% { opacity: 1; transform: translate(638px, 384px); }
      54% { opacity: 1; transform: translate(638px, 340px); }
      58%, 100% { opacity: 0; transform: translate(638px, 340px); }
    }
    @keyframes a1Resp {
      0%, 50% { opacity: 0; transform: translate(504px, 274px); }
      54% { opacity: 1; transform: translate(504px, 274px); }
      64% { opacity: 1; transform: translate(424px, 274px); }
      74% { opacity: 1; transform: translate(424px, 462px); }
      84% { opacity: 1; transform: translate(272px, 462px); }
      90%, 100% { opacity: 0; transform: translate(272px, 462px); }
    }
    @keyframes a1Ui {
      0%, 80% { opacity: 0; transform: translate(174px, 384px); }
      84% { opacity: 1; transform: translate(174px, 384px); }
      94% { opacity: 1; transform: translate(174px, 340px); }
      100% { opacity: 0; transform: translate(174px, 340px); }
    }
    @keyframes a1Sse {
      0%, 62% { opacity: 0; transform: translate(272px, 506px); }
      66% { opacity: 1; transform: translate(272px, 506px); }
      74% { opacity: 1; transform: translate(348px, 506px); }
      86% { opacity: 1; transform: translate(348px, 200px); }
      95% { opacity: 1; transform: translate(504px, 200px); }
      100% { opacity: 0; transform: translate(504px, 200px); }
    }`;
  }

  if (act === 2) {
    return `${base}
    .p-opt { animation: a2Opt 6s linear infinite; }
    .p-mut { animation: a2Mut 6s linear infinite; }
    .p-db { animation: a2Db 6s linear infinite; }
    .p-ack { animation: a2Ack 6s linear infinite; }
    @keyframes a2Opt {
      0% { opacity: 1; transform: translate(174px, 340px); }
      20% { opacity: 1; transform: translate(174px, 384px); }
      26%, 100% { opacity: 0; transform: translate(174px, 384px); }
    }
    @keyframes a2Mut {
      0%, 20% { opacity: 0; transform: translate(272px, 434px); }
      24% { opacity: 1; transform: translate(272px, 434px); }
      34% { opacity: 1; transform: translate(388px, 434px); }
      46% { opacity: 1; transform: translate(388px, 240px); }
      56% { opacity: 1; transform: translate(504px, 240px); }
      62%, 100% { opacity: 0; transform: translate(504px, 240px); }
    }
    @keyframes a2Db {
      0%, 54% { opacity: 0; transform: translate(638px, 340px); }
      58% { opacity: 1; transform: translate(638px, 340px); }
      70% { opacity: 1; transform: translate(638px, 384px); }
      76%, 100% { opacity: 0; transform: translate(638px, 384px); }
    }
    @keyframes a2Ack {
      0%, 66% { opacity: 0; transform: translate(504px, 286px); }
      70% { opacity: 1; transform: translate(504px, 286px); }
      78% { opacity: 1; transform: translate(424px, 286px); }
      88% { opacity: 1; transform: translate(424px, 480px); }
      96% { opacity: 1; transform: translate(272px, 480px); }
      100% { opacity: 0; transform: translate(272px, 480px); }
    }`;
  }

  if (act === 3) {
    return `${base}
    .p-commit { animation: a3Commit 6s linear infinite; }
    .p-sse { animation: a3Sse 6s linear infinite; }
    .p-pull { animation: a3Pull 6s linear infinite; }
    .p-scan { animation: a3Scan 6s linear infinite; }
    .p-delta { animation: a3Delta 6s linear infinite; }
    @keyframes a3Commit {
      0% { opacity: 1; transform: translate(638px, 384px); }
      14% { opacity: 1; transform: translate(638px, 340px); }
      18%, 100% { opacity: 0; transform: translate(638px, 340px); }
    }
    @keyframes a3Sse {
      0%, 10% { opacity: 0; transform: translate(772px, 238px); }
      14% { opacity: 1; transform: translate(772px, 238px); }
      22% { opacity: 1; transform: translate(888px, 238px); }
      30% { opacity: 1; transform: translate(888px, 304px); }
      38% { opacity: 1; transform: translate(1004px, 304px); }
      44%, 100% { opacity: 0; transform: translate(1004px, 304px); }
    }
    @keyframes a3Pull {
      0%, 34% { opacity: 0; transform: translate(1004px, 364px); }
      38% { opacity: 1; transform: translate(1004px, 364px); }
      46% { opacity: 1; transform: translate(918px, 364px); }
      54% { opacity: 1; transform: translate(918px, 294px); }
      62% { opacity: 1; transform: translate(772px, 294px); }
      66%, 100% { opacity: 0; transform: translate(772px, 294px); }
    }
    @keyframes a3Scan {
      0%, 58% { opacity: 0; transform: translate(604px, 340px); }
      61% { opacity: 1; transform: translate(604px, 340px); }
      66% { opacity: 1; transform: translate(604px, 384px); }
      72% { opacity: 1; transform: translate(672px, 384px); }
      78% { opacity: 1; transform: translate(672px, 340px); }
      82%, 100% { opacity: 0; transform: translate(672px, 340px); }
    }
    @keyframes a3Delta {
      0%, 72% { opacity: 0; transform: translate(772px, 326px); }
      76% { opacity: 1; transform: translate(772px, 326px); }
      82% { opacity: 1; transform: translate(858px, 326px); }
      90% { opacity: 1; transform: translate(858px, 424px); }
      96% { opacity: 1; transform: translate(1004px, 424px); }
      100% { opacity: 0; transform: translate(1004px, 424px); }
    }`;
  }

  return `${base}
    .p-up1 { animation: a4Up1 6s linear infinite; }
    .p-down1 { animation: a4Down1 6s linear infinite; }
    .p-up2 { animation: a4Up2 6s linear infinite; }
    .p-down2 { animation: a4Down2 6s linear infinite; }
    .cursor-glide { animation: a4Cursor 2.2s ease-in-out infinite; }
    @keyframes a4Up1 {
      0% { opacity: 1; transform: translate(272px, 250px); }
      28% { opacity: 1; transform: translate(504px, 250px); }
      34%, 100% { opacity: 0; transform: translate(504px, 250px); }
    }
    @keyframes a4Down1 {
      0%, 26% { opacity: 0; transform: translate(772px, 250px); }
      30% { opacity: 1; transform: translate(772px, 250px); }
      40% { opacity: 1; transform: translate(888px, 250px); }
      50% { opacity: 1; transform: translate(888px, 344px); }
      60% { opacity: 1; transform: translate(1004px, 344px); }
      66%, 100% { opacity: 0; transform: translate(1004px, 344px); }
    }
    @keyframes a4Up2 {
      0%, 48% { opacity: 0; transform: translate(272px, 250px); }
      52% { opacity: 1; transform: translate(272px, 250px); }
      74% { opacity: 1; transform: translate(504px, 250px); }
      78%, 100% { opacity: 0; transform: translate(504px, 250px); }
    }
    @keyframes a4Down2 {
      0%, 70% { opacity: 0; transform: translate(772px, 250px); }
      74% { opacity: 1; transform: translate(772px, 250px); }
      82% { opacity: 1; transform: translate(888px, 250px); }
      90% { opacity: 1; transform: translate(888px, 344px); }
      97% { opacity: 1; transform: translate(1004px, 344px); }
      100% { opacity: 0; transform: translate(1004px, 344px); }
    }
    @keyframes a4Cursor {
      0%, 100% { transform: translate(0px, 0px); }
      50% { transform: translate(18px, 0px); }
    }`;
}

function renderSyncActNavPills(act: 1 | 2 | 3 | 4): string {
  return SYNC_ACTS.map((item, idx) => {
    const x = 52 + idx * 298;
    const isCurrent = item.index === act;
    const isDone = item.index < act;
    const fill = isCurrent ? item.tint : isDone ? '#f0fdf4' : '#ffffff';
    const stroke = isCurrent ? item.color : isDone ? '#86efac' : '#e5dfd6';
    const strokeW = isCurrent ? 2 : 1.2;
    const textFill = isCurrent ? item.textDark : isDone ? '#15803d' : '#71717a';
    const label = isDone ? `✓ ${item.shortLabel}` : item.shortLabel;
    const dot = isCurrent ? `<circle cx="${x + 22}" cy="100" r="5" fill="${item.color}" />` : '';
    const textX = isCurrent ? x + 148 : x + 141;
    return `
      <rect x="${x}" y="82" width="282" height="36" rx="10" fill="${fill}" stroke="${stroke}" stroke-width="${strokeW}" />
      ${dot}
      <text x="${textX}" y="105" text-anchor="middle" font-size="12" font-weight="${isCurrent ? '700' : '600'}" fill="${textFill}">${label}</text>`;
  }).join('');
}

function renderSyncActOverlay(act: 1 | 2 | 3 | 4, uid: string): string {
  if (act === 1) {
    return `
      <rect x="76" y="184" width="196" height="156" rx="12" fill="none" stroke="#059669" stroke-width="2.5" filter="url(#${uid}Glow)" />
      <rect x="76" y="384" width="196" height="156" rx="12" fill="none" stroke="#059669" stroke-width="2.5" filter="url(#${uid}Glow)" />
      <rect x="504" y="184" width="268" height="156" rx="12" fill="none" stroke="#059669" stroke-width="2.5" filter="url(#${uid}Glow)" />
      <rect x="504" y="384" width="268" height="156" rx="12" fill="none" stroke="#059669" stroke-width="2.5" filter="url(#${uid}Glow)" />

      <path class="flow-dash" d="M 272 424 L 388 424 L 388 232 L 502 232" fill="none" stroke="#059669" stroke-width="2.5" marker-end="url(#${uid}Arr)" />
      <rect x="312" y="400" width="122" height="20" rx="5" fill="#ecfdf5" stroke="#6ee7b7" stroke-width="1" />
      <text x="373" y="414" text-anchor="middle" font-size="10" font-weight="700" fill="#065f46">① GET /snapshot</text>

      <path class="flow-dash" d="M 638 340 L 638 382" fill="none" stroke="#059669" stroke-width="2.4" marker-start="url(#${uid}Arr)" marker-end="url(#${uid}Arr)" />
      <rect x="646" y="352" width="110" height="20" rx="5" fill="#ecfdf5" stroke="#6ee7b7" stroke-width="1" />
      <text x="701" y="366" text-anchor="middle" font-size="9.8" font-weight="600" fill="#065f46">② 全量节点 + 游标</text>

      <path class="flow-dash" d="M 504 274 L 424 274 L 424 462 L 274 462" fill="none" stroke="#059669" stroke-width="2.5" marker-end="url(#${uid}Arr)" />
      <rect x="314" y="468" width="136" height="20" rx="5" fill="#ecfdf5" stroke="#6ee7b7" stroke-width="1" />
      <text x="382" y="482" text-anchor="middle" font-size="9.8" font-weight="600" fill="#065f46">③ 落盘 nodes + cursors</text>

      <path class="flow-dash" d="M 174 384 L 174 342" fill="none" stroke="#059669" stroke-width="2.4" marker-end="url(#${uid}Arr)" />
      <rect x="96" y="349" width="156" height="24" rx="12" fill="#059669" />
      <text x="174" y="365" text-anchor="middle" font-size="10.2" font-weight="700" fill="#ffffff">④ 渲染目录树 · 首屏秒开</text>

      <path class="flow-dash-slow" d="M 272 506 L 348 506 L 348 200 L 502 200" fill="none" stroke="#10b981" stroke-width="2.2" marker-end="url(#${uid}Arr)" />
      <rect x="300" y="180" width="184" height="20" rx="5" fill="#d1fae5" stroke="#6ee7b7" stroke-width="1" />
      <text x="392" y="194" text-anchor="middle" font-size="9.8" font-weight="700" fill="#065f46">⑤ 建连 GET /events（SSE）</text>

      <rect x="288" y="516" width="200" height="26" rx="6" fill="#ecfdf5" stroke="#6ee7b7" stroke-width="1" />
      <text x="388" y="533" text-anchor="middle" font-size="9.6" font-weight="600" fill="#047857">积压队列立即 flush · 退避 1.2s→15s</text>

      <g class="p-req"><circle cx="0" cy="0" r="8" fill="#059669" stroke="#ffffff" stroke-width="2" /></g>
      <g class="p-db"><circle cx="0" cy="0" r="7" fill="#059669" stroke="#ffffff" stroke-width="2" /></g>
      <g class="p-resp">
        <rect x="-26" y="-11" width="52" height="22" rx="11" fill="#059669" stroke="#ffffff" stroke-width="2" />
        <text x="0" y="3.5" text-anchor="middle" font-size="9" font-weight="700" fill="#ffffff">快照</text>
      </g>
      <g class="p-ui"><circle cx="0" cy="0" r="7" fill="#10b981" stroke="#ffffff" stroke-width="2" /></g>
      <g class="p-sse">
        <rect x="-22" y="-10" width="44" height="20" rx="10" fill="#047857" stroke="#ffffff" stroke-width="1.8" />
        <text x="0" y="3.5" text-anchor="middle" font-size="8.8" font-weight="700" fill="#ffffff">SSE</text>
      </g>`;
  }

  if (act === 2) {
    return `
      <rect x="76" y="184" width="196" height="156" rx="12" fill="none" stroke="#f97316" stroke-width="2.5" filter="url(#${uid}Glow)" />
      <rect x="76" y="384" width="196" height="156" rx="12" fill="none" stroke="#f97316" stroke-width="2.5" filter="url(#${uid}Glow)" />
      <rect x="504" y="184" width="268" height="156" rx="12" fill="none" stroke="#f97316" stroke-width="2.5" filter="url(#${uid}Glow)" />
      <rect x="504" y="384" width="268" height="156" rx="12" fill="none" stroke="#f97316" stroke-width="2.5" filter="url(#${uid}Glow)" />

      <path class="flow-dash" d="M 174 340 L 174 382" fill="none" stroke="#f97316" stroke-width="2.6" marker-end="url(#${uid}Arr)" />
      <rect x="86" y="348" width="176" height="24" rx="12" fill="#f97316" />
      <text x="174" y="364" text-anchor="middle" font-size="10.2" font-weight="700" fill="#ffffff">① 0ms 乐观写本地 · 立即上屏</text>

      <path class="flow-dash" d="M 272 434 L 388 434 L 388 240 L 502 240" fill="none" stroke="#f97316" stroke-width="2.6" marker-end="url(#${uid}Arr)" />
      <rect x="288" y="210" width="200" height="22" rx="5" fill="#fff7ed" stroke="#fdba74" stroke-width="1.2" />
      <text x="388" y="225" text-anchor="middle" font-size="9.8" font-weight="700" fill="#c2410c">② POST /mutations（180ms / ≤50条）</text>

      <rect x="288" y="396" width="180" height="26" rx="6" fill="#ffedd5" stroke="#fdba74" stroke-width="1" />
      <text x="378" y="413" text-anchor="middle" font-size="9.8" font-weight="600" fill="#9a3412">每条附唯一 mutationId 幂等键</text>

      <path class="flow-dash" d="M 638 340 L 638 382" fill="none" stroke="#f97316" stroke-width="2.6" marker-end="url(#${uid}Arr)" />
      <rect x="646" y="349" width="124" height="24" rx="12" fill="#ea580c" />
      <text x="708" y="365" text-anchor="middle" font-size="10" font-weight="700" fill="#ffffff">③ 事务落库 rev=102</text>

      <path class="flow-dash" d="M 504 286 L 424 286 L 424 480 L 274 480" fill="none" stroke="#fb923c" stroke-width="2.2" marker-end="url(#${uid}Arr)" />
      <rect x="292" y="488" width="192" height="22" rx="5" fill="#fff7ed" stroke="#fdba74" stroke-width="1" />
      <text x="388" y="503" text-anchor="middle" font-size="9.8" font-weight="600" fill="#c2410c">④ 回执 applied 出队（失败≤10次）</text>

      <g class="p-opt"><circle cx="0" cy="0" r="8" fill="#f97316" stroke="#ffffff" stroke-width="2" /></g>
      <g class="p-mut">
        <rect x="-26" y="-11" width="52" height="22" rx="11" fill="#f97316" stroke="#ffffff" stroke-width="2" />
        <text x="0" y="3.5" text-anchor="middle" font-size="9" font-weight="700" fill="#ffffff">批次×N</text>
      </g>
      <g class="p-db"><circle cx="0" cy="0" r="8" fill="#ea580c" stroke="#ffffff" stroke-width="2" /></g>
      <g class="p-ack">
        <rect x="-20" y="-10" width="40" height="20" rx="10" fill="#fb923c" stroke="#ffffff" stroke-width="1.8" />
        <text x="0" y="3.5" text-anchor="middle" font-size="8.8" font-weight="700" fill="#ffffff">ACK</text>
      </g>`;
  }

  if (act === 3) {
    return `
      <rect x="504" y="184" width="268" height="156" rx="12" fill="none" stroke="#0284c7" stroke-width="2.5" filter="url(#${uid}Glow)" />
      <rect x="504" y="384" width="268" height="156" rx="12" fill="none" stroke="#0284c7" stroke-width="2.5" filter="url(#${uid}Glow)" />
      <rect x="1004" y="264" width="200" height="200" rx="12" fill="none" stroke="#0284c7" stroke-width="2.5" filter="url(#${uid}Glow)" />

      <path class="flow-dash" d="M 772 238 L 888 238 L 888 304 L 1002 304" fill="none" stroke="#0284c7" stroke-width="2.5" marker-end="url(#${uid}Arr)" />
      <rect x="790" y="210" width="176" height="22" rx="5" fill="#f0f9ff" stroke="#7dd3fc" stroke-width="1.2" />
      <text x="878" y="225" text-anchor="middle" font-size="9.8" font-weight="700" fill="#0369a1">① SSE: sync（仅通知唤醒）</text>

      <path class="flow-dash" d="M 1004 364 L 918 364 L 918 294 L 774 294" fill="none" stroke="#0284c7" stroke-width="2.4" marker-end="url(#${uid}Arr)" />
      <rect x="786" y="372" width="202" height="22" rx="5" fill="#f0f9ff" stroke="#7dd3fc" stroke-width="1" />
      <text x="887" y="387" text-anchor="middle" font-size="9.6" font-weight="700" fill="#0369a1">② POST /sync（双游标 · limit=200）</text>

      <path class="flow-dash" d="M 604 340 L 604 382" fill="none" stroke="#0284c7" stroke-width="2.2" marker-end="url(#${uid}Arr)" />
      <path class="flow-dash" d="M 672 384 L 672 342" fill="none" stroke="#0284c7" stroke-width="2.2" marker-end="url(#${uid}Arr)" />
      <rect x="514" y="352" width="84" height="20" rx="4" fill="#e0f2fe" />
      <text x="556" y="366" text-anchor="middle" font-size="9.2" font-weight="600" fill="#0369a1">按游标扫描</text>
      <rect x="680" y="352" width="84" height="20" rx="4" fill="#e0f2fe" />
      <text x="722" y="366" text-anchor="middle" font-size="9.2" font-weight="600" fill="#0369a1">返回增量集</text>

      <path class="flow-dash" d="M 772 326 L 858 326 L 858 424 L 1002 424" fill="none" stroke="#0284c7" stroke-width="2.6" marker-end="url(#${uid}Arr)" />
      <rect x="786" y="432" width="202" height="22" rx="5" fill="#e0f2fe" stroke="#7dd3fc" stroke-width="1" />
      <text x="887" y="447" text-anchor="middle" font-size="9.6" font-weight="700" fill="#0369a1">③ nodes + Base64 Yjs 增量回传</text>

      <rect x="996" y="478" width="214" height="30" rx="15" fill="#0284c7" filter="url(#${uid}Glow)" />
      <text x="1103" y="497" text-anchor="middle" font-size="10.2" font-weight="700" fill="#ffffff">④ REMOTE_ORIGIN 合入 · 防回环</text>

      <g class="p-commit"><circle cx="0" cy="0" r="7" fill="#0284c7" stroke="#ffffff" stroke-width="2" /></g>
      <g class="p-sse">
        <rect x="-22" y="-10" width="44" height="20" rx="10" fill="#0284c7" stroke="#ffffff" stroke-width="1.8" />
        <text x="0" y="3.5" text-anchor="middle" font-size="8.8" font-weight="700" fill="#ffffff">sync</text>
      </g>
      <g class="p-pull">
        <rect x="-26" y="-10" width="52" height="20" rx="10" fill="#0369a1" stroke="#ffffff" stroke-width="1.8" />
        <text x="0" y="3.5" text-anchor="middle" font-size="8.6" font-weight="700" fill="#ffffff">cursor?</text>
      </g>
      <g class="p-scan"><circle cx="0" cy="0" r="7" fill="#0ea5e9" stroke="#ffffff" stroke-width="2" /></g>
      <g class="p-delta">
        <rect x="-26" y="-11" width="52" height="22" rx="11" fill="#0284c7" stroke="#ffffff" stroke-width="2" />
        <text x="0" y="3.5" text-anchor="middle" font-size="9" font-weight="700" fill="#ffffff">增量包</text>
      </g>`;
  }

  return `
    <rect x="76" y="184" width="196" height="156" rx="12" fill="none" stroke="#7c3aed" stroke-width="2.5" filter="url(#${uid}Glow)" />
    <rect x="504" y="184" width="268" height="156" rx="12" fill="none" stroke="#7c3aed" stroke-width="2.5" filter="url(#${uid}Glow)" />
    <rect x="1004" y="264" width="200" height="200" rx="12" fill="none" stroke="#7c3aed" stroke-width="2.5" filter="url(#${uid}Glow)" />

    <rect x="504" y="384" width="268" height="156" rx="12" fill="#f7f5f2" fill-opacity="0.84" stroke="#a1a1aa" stroke-width="1.8" stroke-dasharray="6 4" />
    <rect x="536" y="440" width="204" height="44" rx="10" fill="#ede9fe" stroke="#8b5cf6" stroke-width="1.5" />
    <text x="638" y="459" text-anchor="middle" font-size="11.5" font-weight="700" fill="#5b21b6">✕ 旁路跳过数据库</text>
    <text x="638" y="476" text-anchor="middle" font-size="9.8" fill="#6d28d9">不落库 · 零 DB 写入压力</text>

    <path class="flow-dash" d="M 272 250 L 502 250" fill="none" stroke="#7c3aed" stroke-width="2.8" marker-end="url(#${uid}Arr)" />
    <rect x="294" y="216" width="188" height="24" rx="5" fill="#f5f3ff" stroke="#c4b5fd" stroke-width="1.2" />
    <text x="388" y="232" text-anchor="middle" font-size="9.8" font-weight="700" fill="#5b21b6">① POST /awareness（内存上报）</text>
    <text x="388" y="272" text-anchor="middle" font-size="9.6" fill="#6d28d9">clientId · activeNodeId · yjsAwareness</text>

    <rect x="558" y="302" width="160" height="24" rx="12" fill="#7c3aed" />
    <text x="638" y="318" text-anchor="middle" font-size="10" font-weight="700" fill="#ffffff">纯内存房间实时转发</text>

    <path class="flow-dash" d="M 772 250 L 888 250 L 888 344 L 1002 344" fill="none" stroke="#7c3aed" stroke-width="2.8" marker-end="url(#${uid}Arr)" />
    <rect x="792" y="216" width="194" height="24" rx="5" fill="#f5f3ff" stroke="#c4b5fd" stroke-width="1.2" />
    <text x="889" y="232" text-anchor="middle" font-size="9.8" font-weight="700" fill="#5b21b6">② SSE: yjs-awareness 直推</text>

    <rect x="996" y="478" width="214" height="30" rx="15" fill="#7c3aed" filter="url(#${uid}Glow)" />
    <text x="1103" y="497" text-anchor="middle" font-size="10.2" font-weight="700" fill="#ffffff">③ 过滤自身 clientId · 渲染光标</text>

    <g transform="translate(1134, 404)">
      <g class="cursor-glide">
        <line x1="0" y1="0" x2="0" y2="18" stroke="#7c3aed" stroke-width="2.4" />
        <rect x="0" y="-13" width="38" height="14" rx="3" fill="#7c3aed" />
        <text x="19" y="-3" text-anchor="middle" font-size="8" font-weight="700" fill="#ffffff">协作者A</text>
      </g>
    </g>

    <g class="p-up1"><circle cx="0" cy="0" r="8" fill="#7c3aed" stroke="#ffffff" stroke-width="2" /></g>
    <g class="p-down1"><circle cx="0" cy="0" r="8" fill="#8b5cf6" stroke="#ffffff" stroke-width="2" /></g>
    <g class="p-up2"><circle cx="0" cy="0" r="6" fill="#a855f7" stroke="#ffffff" stroke-width="1.8" /></g>
    <g class="p-down2"><circle cx="0" cy="0" r="6" fill="#a855f7" stroke="#ffffff" stroke-width="1.8" /></g>`;
}

function renderVorkSpaceSyncAct(act: 1 | 2 | 3 | 4): string {
  const meta = SYNC_ACTS[act - 1];
  const uid = `vsSyncA${act}`;
  const badges = meta.badges
    .map((label, idx) => {
      const bx = 744 + idx * 120;
      return `
        <rect x="${bx}" y="603" width="112" height="22" rx="6" fill="${meta.tint}" stroke="${meta.border}" stroke-width="1" />
        <text x="${bx + 56}" y="618" text-anchor="middle" font-size="9.5" font-weight="700" fill="${meta.textDark}">${label}</text>`;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" font-family="Inter, -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif">
  <defs>
    <pattern id="${uid}Grid" width="20" height="20" patternUnits="userSpaceOnUse">
      <circle cx="10" cy="10" r="1" fill="#d8d2c8" opacity="0.65" />
    </pattern>
    <filter id="${uid}Shadow" x="-8%" y="-12%" width="116%" height="128%">
      <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#18181b" flood-opacity="0.06" />
    </filter>
    <filter id="${uid}Glow" x="-25%" y="-25%" width="150%" height="150%">
      <feDropShadow dx="0" dy="0" stdDeviation="5" flood-color="${meta.color}" flood-opacity="0.45" />
    </filter>
    <marker id="${uid}Arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="${meta.color}" />
    </marker>
  </defs>
  <style>${renderSyncActCss(act, meta.color)}</style>

  <rect width="1280" height="720" fill="#f7f5f2" />
  <rect x="12" y="12" width="1256" height="696" rx="14" fill="url(#${uid}Grid)" />

  <text x="52" y="44" font-size="22" font-weight="700" fill="#18181b">Vork Space 数据流与同步机制 · 动态分幕解说</text>
  <text x="52" y="67" font-size="12.5" fill="#52525b">4 幕暖纸架构动图（每幕 6 秒）— 冷启动快照、乐观写批提交、SSE 双游标同步与 Awareness 内存旁路</text>

  ${renderSyncActNavPills(act)}

  <g transform="translate(52, 126)">
    <rect x="0" y="0" width="1176" height="5" rx="2.5" fill="#e5dfd6" />
    <rect class="vs-progress-bar" x="0" y="0" width="1176" height="5" rx="2.5" fill="${meta.color}" />
  </g>

  <rect x="52" y="144" width="1176" height="438" rx="14" fill="#ffffff" fill-opacity="0.6" stroke="#e5dfd6" stroke-width="1.2" />
  <text x="388" y="168" text-anchor="middle" font-size="10.5" fill="#a1a1aa">HTTP REST / SSE 通道</text>
  <text x="888" y="168" text-anchor="middle" font-size="10.5" fill="#a1a1aa">SSE 推送 / 双游标拉取通道</text>

  <g filter="url(#${uid}Shadow)">
    <rect x="76" y="184" width="196" height="156" rx="12" fill="#ffffff" stroke="#d4d4d8" stroke-width="1.5" />
    <rect x="90" y="198" width="70" height="20" rx="5" fill="#f4f4f5" />
    <text x="125" y="212" text-anchor="middle" font-size="10" font-weight="600" fill="#52525b">编辑端 A</text>
    <text x="90" y="242" font-size="13.5" font-weight="700" fill="#18181b">客户端 A（UI）</text>
    <text x="90" y="264" font-size="10.5" fill="#52525b">· workspace-store</text>
    <text x="90" y="282" font-size="10.5" fill="#52525b">· Tiptap + Y.Doc 会话</text>
    <text x="90" y="300" font-size="10.5" fill="#52525b">· Awareness 光标状态</text>
    <text x="90" y="320" font-size="10" fill="#71717a">apps/web · editor · crdt</text>
  </g>

  <g filter="url(#${uid}Shadow)">
    <rect x="76" y="384" width="196" height="156" rx="12" fill="#ffffff" stroke="#d4d4d8" stroke-width="1.5" />
    <rect x="90" y="398" width="82" height="20" rx="5" fill="#f4f4f5" />
    <text x="131" y="412" text-anchor="middle" font-size="10" font-weight="600" fill="#52525b">Local-First</text>
    <text x="90" y="442" font-size="13.5" font-weight="700" fill="#18181b">本地引擎 A</text>
    <text x="90" y="464" font-size="10.5" fill="#52525b">· SpaceSyncEngine</text>
    <text x="90" y="482" font-size="10.5" fill="#52525b">· IndexedDB (nodes / docs)</text>
    <text x="90" y="500" font-size="10.5" fill="#52525b">· mutations 队列 + cursors</text>
    <text x="90" y="520" font-size="10" fill="#71717a">packages/client</text>
  </g>

  <g filter="url(#${uid}Shadow)">
    <rect x="504" y="184" width="268" height="156" rx="12" fill="#ffffff" stroke="#d4d4d8" stroke-width="1.5" />
    <rect x="520" y="198" width="88" height="20" rx="5" fill="#f4f4f5" />
    <text x="564" y="212" text-anchor="middle" font-size="10" font-weight="600" fill="#52525b">服务端中枢</text>
    <text x="520" y="242" font-size="13.5" font-weight="700" fill="#18181b">Vork Server · SpaceModule</text>
    <text x="520" y="264" font-size="10.5" fill="#52525b">· SpaceService（幂等事务 / 游标扫描）</text>
    <text x="520" y="282" font-size="10.5" fill="#52525b">· SpaceRealtimeService（SSE 房间池）</text>
    <text x="520" y="300" font-size="10.5" fill="#52525b">· 内存缓存最新 awareness / 光标帧</text>
    <text x="520" y="320" font-size="10" fill="#71717a">REST API + /events 长连接</text>
  </g>

  <g filter="url(#${uid}Shadow)">
    <rect x="504" y="384" width="268" height="156" rx="12" fill="#ffffff" stroke="#d4d4d8" stroke-width="1.5" />
    <rect x="520" y="398" width="82" height="20" rx="5" fill="#f4f4f5" />
    <text x="561" y="412" text-anchor="middle" font-size="10" font-weight="600" fill="#52525b">持久化层</text>
    <text x="520" y="442" font-size="13.5" font-weight="700" fill="#18181b">PostgreSQL（冷热分离）</text>
    <text x="520" y="464" font-size="10.5" fill="#52525b">· space_nodes / _node_updates</text>
    <text x="520" y="482" font-size="10.5" fill="#52525b">· space_documents / _doc_updates</text>
    <text x="520" y="500" font-size="10.5" fill="#52525b">· space_mutation_receipts（去重）</text>
    <text x="520" y="520" font-size="10" fill="#71717a">BIGSERIAL revision 充当同步游标</text>
  </g>

  <g filter="url(#${uid}Shadow)">
    <rect x="1004" y="264" width="200" height="200" rx="12" fill="#ffffff" stroke="#d4d4d8" stroke-width="1.5" />
    <rect x="1018" y="278" width="70" height="20" rx="5" fill="#f4f4f5" />
    <text x="1053" y="292" text-anchor="middle" font-size="10" font-weight="600" fill="#52525b">协作端 B</text>
    <text x="1018" y="324" font-size="13.5" font-weight="700" fill="#18181b">客户端 B（协作者）</text>
    <text x="1018" y="348" font-size="10.5" fill="#52525b">· SpaceSyncEngine</text>
    <text x="1018" y="368" font-size="10.5" fill="#52525b">· IndexedDB 本地缓存</text>
    <text x="1018" y="388" font-size="10.5" fill="#52525b">· Y.Doc 协同文档合并</text>
    <text x="1018" y="408" font-size="10.5" fill="#52525b">· 远端彩色光标渲染</text>
    <text x="1018" y="438" font-size="10" fill="#71717a">与 A 共享同一工作区房间</text>
  </g>

  ${renderSyncActOverlay(act, uid)}

  <rect x="52" y="594" width="1176" height="40" rx="10" fill="#ffffff" stroke="#dfd8ce" stroke-width="1.2" />
  <rect x="52" y="594" width="7" height="40" rx="3.5" fill="${meta.color}" />
  <text x="74" y="618" font-size="11.2" font-weight="600" fill="#3f3f46">${meta.stripSummary}</text>
  ${badges}
</svg>`;
}

export const VORK_SPACE_SYNC_FLOW_TEMPLATE: IShowcaseTemplate = {
  id: 'vork-space-sync-flow-4act',
  title: 'Vork Space 数据流与同步机制（4 幕解说）',
  description:
    '4 幕暖纸编辑部风架构动图：依次拆解 Local-First 冷启动快照、乐观写与幂等批提交、SSE 唤醒 + 双游标增量拉取（Yjs Origin 防回环），以及 Awareness 纯内存光标旁路。',
  prompt:
    '用 4 幕暖纸点阵编辑部风动画拆解 Vork Space（Local-First 实时协同工作区）的数据流与同步机制，保持固定 5 角色舞台（客户端 A、本地引擎 A、Vork Server、PostgreSQL、客户端 B）：第 1 幕展示 GET /snapshot 冷启动落盘 IndexedDB 并建连 SSE /events；第 2 幕展示 0ms 乐观写本地、180ms 防抖合批（≤50 条）与 mutationId 幂等落库；第 3 幕展示 SSE sync 唤醒协作者 B、双游标增量拉取与 REMOTE_ORIGIN 防回环合入 Y.Doc；第 4 幕在 PostgreSQL 上叠加“旁路跳过·不落库”遮罩，展示 Awareness 光标经内存房间直推与远端动态光标渲染。',
  category: 'tech',
  mode: 'video',
  aspectRatio: '16:9',
  background: 'light-paper',
  stylePreset: 'editorial-diagram',
  tags: ['多场景解说', 'Local-First', 'Vork 生态'],
  scenes: [
    {
      id: 'scene-vork-sync-1',
      title: '01 · 冷启动快照与断线自愈',
      durationMs: 6000,
      transition: 'fade',
      subtitle:
        '冷启动先读本地游标与积压队列，通过 GET /snapshot 拉取全量快照落盘 IndexedDB 秒开首屏，并建连 SSE /events 补发离线队列。',
      stylePreset: 'editorial-diagram',
      svgMarkup: renderVorkSpaceSyncAct(1),
    },
    {
      id: 'scene-vork-sync-2',
      title: '02 · 乐观写与幂等批提交',
      durationMs: 6000,
      transition: 'fade',
      subtitle:
        '编辑文档或发消息时先 0ms 乐观写本地立即上屏，再按 180ms 防抖合批（≤50 条）携 mutationId 提交 POST /mutations 幂等落库。',
      stylePreset: 'editorial-diagram',
      svgMarkup: renderVorkSpaceSyncAct(2),
    },
    {
      id: 'scene-vork-sync-3',
      title: '03 · SSE 唤醒与双游标增量拉取',
      durationMs: 6000,
      transition: 'fade',
      subtitle:
        '事务提交后服务端仅推轻量 SSE sync 唤醒协作者 B，B 按 nodeCursor 与 documentCursor 拉取增量，并以 REMOTE_ORIGIN 合入 Y.Doc 防回环。',
      stylePreset: 'editorial-diagram',
      svgMarkup: renderVorkSpaceSyncAct(3),
    },
    {
      id: 'scene-vork-sync-4',
      title: '04 · Awareness 在线态内存旁路',
      durationMs: 6000,
      transition: 'fade',
      subtitle:
        '高频在线态与协同光标通过 POST /awareness 直达内存房间并经 SSE yjs-awareness 广播，全程绕过 PostgreSQL 不落库，零 DB 压力。',
      stylePreset: 'editorial-diagram',
      svgMarkup: renderVorkSpaceSyncAct(4),
    },
  ],
};
