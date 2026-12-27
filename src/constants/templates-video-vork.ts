import type { ISceneItem, IShowcaseTemplate } from '@/types/animation';

const esc = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

interface IProjectNode {
  tag: string;
  title: string;
  sub: string;
  accent?: string;
}

interface IProjectFlowStep {
  code: string;
  title: string;
  detail: string;
  accent: string;
}

export interface IVorkProjectSpec {
  key: string;
  name: string;
  category: string;
  accent: string;
  accentBg: string;
  tagline: string;
  deps: Array<{ label: string; color: string }>;
  stats: Array<{ k: string; v: string }>;
  archTitle: string;
  archSubtitle: string;
  archGroups: Array<{ label: string; nodes: IProjectNode[] }>;
  flowTitle: string;
  flowSubtitle: string;
  flowSteps: IProjectFlowStep[];
  highlights: Array<{ title: string; desc: string }>;
}

// Editorial Swiss-paper palette (zero neon / zero AI purple-cyan glow)
const INK = '#18181B';
const MUTED = '#52525B';
const SUBTLE = '#71717A';
const PAPER = '#FAF9F6';
const CARD = '#FFFFFF';
const BORDER = '#D6D3CD';
const BORDER_SOFT = '#E7E5E0';

const CH_UI = '#1E3A8A'; // Deep Ink Blue — vork-ui
const CH_API = '#EA580C'; // Editorial Orange (Primary) — vork-server HTTP API
const CH_WS = '#15803D'; // Forest Pine — workspace internal
const PRIMARY = '#EA580C'; // Warm Editorial Orange (brand primary)
const PRIMARY_BG = '#FFF7ED';

const CHAPTERS = [
  '全景',
  'vork-ui',
  'vork-server',
  'vork-admin',
  'vork-blog',
  'vork-tool',
  'pick-one',
  'motionsvg',
  'wisp',
  'agent-daily',
  '总结',
];

const SHARED_CSS = `
  text { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", Helvetica, Arial, sans-serif; }
  .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
  @keyframes vFadeUp { 0% { opacity: 0; transform: translateY(14px); } 100% { opacity: 1; transform: translateY(0); } }
  @keyframes vFadeIn { 0% { opacity: 0; } 100% { opacity: 1; } }
  @keyframes vDash { to { stroke-dashoffset: -24; } }
  @keyframes vPulse { 0% { transform: scale(1); opacity: 0.65; } 100% { transform: scale(2.1); opacity: 0; } }
  @keyframes vBar { 0% { transform: scaleX(0); } 100% { transform: scaleX(1); } }
  .v-up-1 { animation: vFadeUp 0.55s 0.04s cubic-bezier(0.22, 1, 0.36, 1) both; }
  .v-up-2 { animation: vFadeUp 0.55s 0.16s cubic-bezier(0.22, 1, 0.36, 1) both; }
  .v-up-3 { animation: vFadeUp 0.55s 0.3s cubic-bezier(0.22, 1, 0.36, 1) both; }
  .v-up-4 { animation: vFadeUp 0.55s 0.44s cubic-bezier(0.22, 1, 0.36, 1) both; }
  .v-in { animation: vFadeIn 0.6s ease-out both; }
  .v-flow { animation: vDash 1.6s linear infinite; }
  .v-pulse { transform-box: fill-box; transform-origin: center; animation: vPulse 2.2s ease-out infinite; }
  .v-bar { transform-box: fill-box; transform-origin: left center; animation: vBar 0.8s 0.3s cubic-bezier(0.22, 1, 0.36, 1) both; }
  @media (prefers-reduced-motion: reduce) {
    .v-up-1, .v-up-2, .v-up-3, .v-up-4, .v-in, .v-flow, .v-pulse, .v-bar { animation: none; }
  }
`;

function renderCanvasBase(uid: string, accent: string): string {
  return `
  <defs>
    <pattern id="${uid}-grid" width="28" height="28" patternUnits="userSpaceOnUse">
      <circle cx="1.2" cy="1.2" r="0.9" fill="#D6D3CD" opacity="0.65" />
    </pattern>
    <filter id="${uid}-sh" x="-8%" y="-8%" width="116%" height="124%">
      <feDropShadow dx="0" dy="1.5" stdDeviation="2.5" flood-color="#18181B" flood-opacity="0.05" />
    </filter>
    <marker id="${uid}-arr" viewBox="0 0 10 10" refX="8.6" refY="5" markerWidth="6.2" markerHeight="6.2" orient="auto">
      <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="${accent}" />
    </marker>
    <marker id="${uid}-arr-ui" viewBox="0 0 10 10" refX="8.6" refY="5" markerWidth="6.2" markerHeight="6.2" orient="auto">
      <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="${CH_UI}" />
    </marker>
    <marker id="${uid}-arr-api" viewBox="0 0 10 10" refX="8.6" refY="5" markerWidth="6.2" markerHeight="6.2" orient="auto">
      <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="${CH_API}" />
    </marker>
    <marker id="${uid}-arr-ws" viewBox="0 0 10 10" refX="8.6" refY="5" markerWidth="6.2" markerHeight="6.2" orient="auto">
      <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="${CH_WS}" />
    </marker>
  </defs>
  <rect width="1280" height="720" fill="${PAPER}" />
  <rect width="1280" height="720" fill="url(#${uid}-grid)" />
  <rect x="0" y="0" width="1280" height="4" fill="${accent}" />`;
}

function renderChapterRail(activeChapter: number, accent: string): string {
  const startX = 64;
  const totalW = 1152;
  const gap = 5;
  const segW = (totalW - gap * (CHAPTERS.length - 1)) / CHAPTERS.length;
  const segs = CHAPTERS.map((label, idx) => {
    const x = startX + idx * (segW + gap);
    const done = idx < activeChapter;
    const active = idx === activeChapter;
    const fill = active ? accent : done ? '#18181B' : BORDER_SOFT;
    const textFill = active ? INK : done ? '#3F3F46' : '#A1A1AA';
    return `<g>
      <rect x="${x.toFixed(1)}" y="26" width="${segW.toFixed(1)}" height="4" rx="2" fill="${fill}" />
      <text x="${(x + segW / 2).toFixed(1)}" y="47" text-anchor="middle" fill="${textFill}" font-size="10.5" font-weight="${active ? '700' : '500'}">${esc(label)}</text>
    </g>`;
  }).join('\n  ');
  return `<g>${segs}</g>`;
}

function renderOverviewScene(): ISceneItem {
  const uid = 've00';
  const leftNodes = [
    {
      y: 214,
      tag: 'NPM UI',
      title: 'vork-ui',
      sub: '零依赖 Vue 3 组件库 · ^1.1.1',
      color: CH_UI,
      bg: '#EFF6FF',
    },
    {
      y: 326,
      tag: 'API',
      title: 'vork-server',
      sub: 'NestJS + PostgreSQL · api.vorkweb.cn',
      color: CH_API,
      bg: '#FFF7ED',
    },
    {
      y: 446,
      tag: 'WS',
      title: 'server-core',
      sub: '仓内 workspace 共享服务端包',
      color: CH_WS,
      bg: '#F0FDF4',
    },
  ];

  const rightNodes = [
    {
      y: 204,
      tag: 'NUXT 3',
      title: 'motionsvg-studio',
      sub: 'AI 矢量 SVG 动画与多场景解说工作台',
      chips: [{ t: 'vork-ui', c: CH_UI, bg: '#EFF6FF' }],
    },
    {
      y: 274,
      tag: 'ADMIN',
      title: 'vork-admin',
      sub: '管理后台 · Vue 3 + Pinia + Vue Query',
      chips: [
        { t: 'vork-ui', c: CH_UI, bg: '#EFF6FF' },
        { t: 'API', c: CH_API, bg: '#FFF7ED' },
      ],
    },
    {
      y: 344,
      tag: 'BLOG',
      title: 'vork-blog',
      sub: '博客与 Agent 工程学习站 · Markdown 管线',
      chips: [
        { t: 'vork-ui', c: CH_UI, bg: '#EFF6FF' },
        { t: 'API', c: CH_API, bg: '#FFF7ED' },
      ],
    },
    {
      y: 414,
      tag: 'TOOL',
      title: 'vork-tool',
      sub: '在线工具站 · 本地计算与 Pyodide Worker',
      chips: [
        { t: 'vork-ui', c: CH_UI, bg: '#EFF6FF' },
        { t: 'API', c: CH_API, bg: '#FFF7ED' },
      ],
    },
    {
      y: 484,
      tag: 'WEAPP',
      title: 'pick-one',
      sub: '微信小程序 · 内联 src/shared/',
      chips: [{ t: 'API', c: CH_API, bg: '#FFF7ED' }],
    },
  ];

  // Clean separated routing lanes: Blue UI x=428, Orange API x=506
  const edges: Array<{
    d: string;
    color: string;
    dash: string;
    marker: string;
    cls: string;
    dur: string;
    begin: string;
  }> = [
    {
      d: 'M 196 410 L 196 446',
      color: CH_WS,
      dash: '',
      marker: `${uid}-arr-ws`,
      cls: '',
      dur: '2.2s',
      begin: '0s',
    },
    // Blue UI lane (x=428)
    {
      d: 'M 328 256 L 428 256 L 428 228 L 616 228',
      color: CH_UI,
      dash: '',
      marker: `${uid}-arr-ui`,
      cls: '',
      dur: '2.8s',
      begin: '0s',
    },
    {
      d: 'M 428 256 L 428 296 L 616 296',
      color: CH_UI,
      dash: '',
      marker: `${uid}-arr-ui`,
      cls: '',
      dur: '3.0s',
      begin: '0.4s',
    },
    {
      d: 'M 428 296 L 428 366 L 616 366',
      color: CH_UI,
      dash: '',
      marker: `${uid}-arr-ui`,
      cls: '',
      dur: '3.2s',
      begin: '0.8s',
    },
    {
      d: 'M 428 366 L 428 436 L 616 436',
      color: CH_UI,
      dash: '',
      marker: `${uid}-arr-ui`,
      cls: '',
      dur: '3.4s',
      begin: '1.2s',
    },
    // Orange HTTP lane (x=506, arrow pointing LEFT to vork-server)
    {
      d: 'M 616 318 L 506 318 L 506 368 L 328 368',
      color: CH_API,
      dash: '5 4',
      marker: `${uid}-arr-api`,
      cls: 'v-flow',
      dur: '2.9s',
      begin: '0.2s',
    },
    {
      d: 'M 616 388 L 506 388 L 506 368',
      color: CH_API,
      dash: '5 4',
      marker: `${uid}-arr-api`,
      cls: 'v-flow',
      dur: '3.0s',
      begin: '0.7s',
    },
    {
      d: 'M 616 458 L 506 458 L 506 368',
      color: CH_API,
      dash: '5 4',
      marker: `${uid}-arr-api`,
      cls: 'v-flow',
      dur: '3.1s',
      begin: '1.1s',
    },
    {
      d: 'M 616 512 L 506 512 L 506 368',
      color: CH_API,
      dash: '5 4',
      marker: `${uid}-arr-api`,
      cls: 'v-flow',
      dur: '3.2s',
      begin: '1.5s',
    },
  ];

  const edgeSvg = edges
    .map((e, i) => {
      const pid = `${uid}-p-${i}`;
      const dash = e.dash ? ` stroke-dasharray="${e.dash}"` : '';
      return `<path id="${pid}" d="${e.d}" fill="none" stroke="${e.color}" stroke-width="2.2"${dash} class="${e.cls}" marker-end="url(#${e.marker})" stroke-linecap="round" stroke-linejoin="round" />
  <circle r="3.4" fill="${e.color}"><animateMotion dur="${e.dur}" begin="${e.begin}" repeatCount="indefinite"><mpath href="#${pid}" /></animateMotion></circle>`;
    })
    .join('\n  ');

  const leftSvg = leftNodes
    .map(
      (n) => `<g filter="url(#${uid}-sh)">
    <rect x="64" y="${n.y}" width="264" height="84" rx="10" fill="${n.bg}" stroke="${n.color}" stroke-width="1.8" />
    <circle cx="309" cy="${n.y + 18}" r="3.8" fill="${n.color}" class="v-pulse" />
    <circle cx="309" cy="${n.y + 18}" r="3.2" fill="${n.color}" />
    <rect x="78" y="${n.y + 12}" width="60" height="17" rx="4" fill="${n.color}" />
    <text x="108" y="${n.y + 24}" text-anchor="middle" fill="#FFFFFF" font-size="9.5" font-weight="700">${n.tag}</text>
    <text x="78" y="${n.y + 50}" fill="${INK}" font-size="17" font-weight="700">${esc(n.title)}</text>
    <text x="78" y="${n.y + 70}" fill="${MUTED}" font-size="11.5">${esc(n.sub)}</text>
  </g>`,
    )
    .join('\n  ');

  const rightSvg = rightNodes
    .map((n) => {
      let cx = 1200;
      const chipSvg = [...n.chips]
        .reverse()
        .map((ch) => {
          const cw = ch.t.length * 7.2 + 16;
          cx -= cw;
          const res = `<rect x="${cx}" y="${n.y + 19}" width="${cw}" height="20" rx="10" fill="${ch.bg}" stroke="${ch.c}" stroke-width="1" />
    <text x="${cx + cw / 2}" y="${n.y + 32.5}" text-anchor="middle" fill="${ch.c}" font-size="10" font-weight="700">${esc(ch.t)}</text>`;
          cx -= 6;
          return res;
        })
        .join('\n    ');
      return `<g filter="url(#${uid}-sh)">
    <rect x="616" y="${n.y}" width="600" height="58" rx="9" fill="${CARD}" stroke="${BORDER}" stroke-width="1.2" />
    <rect x="630" y="${n.y + 12}" width="60" height="16" rx="4" fill="#F4F4F5" />
    <text x="660" y="${n.y + 23.5}" text-anchor="middle" fill="#3F3F46" font-size="9" font-weight="700">${n.tag}</text>
    <text x="702" y="${n.y + 25}" fill="${INK}" font-size="15.5" font-weight="700">${esc(n.title)}</text>
    <text x="630" y="${n.y + 46}" fill="${SUBTLE}" font-size="11.5">${esc(n.sub)}</text>
    ${chipSvg}
  </g>`;
    })
    .join('\n  ');

  const stand = [
    { x: 64, title: 'wisp', tag: 'TAURI 2', sub: 'Tauri 2 + Mihomo 桌面代理客户端（无跨仓依赖）' },
    {
      x: 656,
      title: 'agent-daily',
      tag: 'VITEPRESS',
      sub: '自动化归档 Bot 日刊看板（纯静态站点）',
    },
  ]
    .map(
      (s) => `<g>
    <rect x="${s.x}" y="600" width="560" height="58" rx="9" fill="#FFFFFF" stroke="${BORDER}" stroke-width="1.2" stroke-dasharray="5 4" />
    <rect x="${s.x + 14}" y="619" width="70" height="18" rx="4" fill="#F4F4F5" />
    <text x="${s.x + 49}" y="631.5" text-anchor="middle" fill="#3F3F46" font-size="9" font-weight="700">${s.tag}</text>
    <text x="${s.x + 98}" y="626" fill="${INK}" font-size="15" font-weight="700">${esc(s.title)}</text>
    <text x="${s.x + 98}" y="645" fill="${SUBTLE}" font-size="11.5">${esc(s.sub)}</text>
  </g>`,
    )
    .join('\n  ');

  return {
    id: 'vork-scene-00-overview',
    title: '00 · 生态全景与依赖拓扑',
    durationMs: 6000,
    transition: 'fade',
    subtitle:
      'Vork · Server 全栈生态全景：1 个组件库、1 个统一后端，通过蓝/橙/绿三条独立通道连接 5 个业务应用，另有 2 个独立项目。',
    stylePreset: 'editorial-diagram',
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>${SHARED_CSS}</style>
  ${renderCanvasBase(uid, PRIMARY)}
  ${renderChapterRail(0, PRIMARY)}
  <g class="v-up-1">
    <text x="64" y="96" fill="${INK}" font-size="34" font-weight="800" letter-spacing="-0.5">Vork · Server 生态全景图</text>
    <text x="64" y="122" fill="${MUTED}" font-size="14">9 个活跃项目 · 三色独立走线（蓝 = vork-ui 组件库 · 橙 = vork-server HTTP API · 绿 = 仓内 workspace）</text>
  </g>
  <g class="v-in">
    <rect x="64" y="138" width="1152" height="36" rx="8" fill="${CARD}" stroke="${BORDER_SOFT}" />
    <line x1="88" y1="156" x2="124" y2="156" stroke="${CH_UI}" stroke-width="2.6" />
    <text x="134" y="160" fill="${CH_UI}" font-size="12" font-weight="700">vork-ui 组件库 (^1.1.1)</text>
    <line x1="360" y1="156" x2="396" y2="156" stroke="${CH_API}" stroke-width="2.4" stroke-dasharray="5 4" />
    <text x="406" y="160" fill="${CH_API}" font-size="12" font-weight="700">HTTP 调用 vork-server (api.vorkweb.cn)</text>
    <line x1="704" y1="156" x2="740" y2="156" stroke="${CH_WS}" stroke-width="2.6" />
    <text x="750" y="160" fill="${CH_WS}" font-size="12" font-weight="700">仓内 workspace 依赖</text>
  </g>
  <rect x="374" y="192" width="194" height="370" rx="10" fill="#F4F4F1" stroke="${BORDER_SOFT}" stroke-dasharray="4 4" />
  <text x="428" y="210" text-anchor="middle" fill="${CH_UI}" font-size="9.5" font-weight="700">UI 通道</text>
  <text x="506" y="210" text-anchor="middle" fill="${CH_API}" font-size="9.5" font-weight="700">API 通道</text>
  ${edgeSvg}
  <g class="v-up-2">${leftSvg}</g>
  <g class="v-up-3">${rightSvg}</g>
  <text x="64" y="586" fill="${SUBTLE}" font-size="11" font-weight="700" letter-spacing="0.8">独立项目 · 无跨仓依赖</text>
  <g class="v-up-4">${stand}</g>
</svg>`,
  };
}

function renderProjectArchScene(
  spec: IVorkProjectSpec,
  chapterIdx: number,
  sceneNum: number,
): ISceneItem {
  const uid = `ve${String(sceneNum).padStart(2, '0')}`;
  const groupCount = spec.archGroups.length;
  const startX = 64;
  const totalW = 1152;
  const gap = 36;
  const colW = (totalW - gap * (groupCount - 1)) / groupCount;

  const chips = spec.deps
    .map((d, i) => {
      const x = 1216 - (spec.deps.length - i) * 116;
      return `<rect x="${x}" y="78" width="108" height="24" rx="12" fill="${CARD}" stroke="${d.color}" stroke-width="1.2" />
      <text x="${x + 54}" y="94" text-anchor="middle" fill="${d.color}" font-size="11" font-weight="700">${esc(d.label)}</text>`;
    })
    .join('\n    ');

  const groupsSvg = spec.archGroups
    .map((grp, gi) => {
      const gx = startX + gi * (colW + gap);
      const nh = Math.min(92, Math.floor((316 - (grp.nodes.length - 1) * 14) / grp.nodes.length));
      const nodesSvg = grp.nodes
        .map((node, ni) => {
          const ny = 216 + ni * (nh + 14);
          const nc = node.accent || spec.accent;
          const isFocal = gi === 0 && ni === 0;
          const tagW = Math.max(46, node.tag.length * 6.8 + 14);
          return `<g filter="url(#${uid}-sh)">
            <rect x="${(gx + 16).toFixed(1)}" y="${ny}" width="${(colW - 32).toFixed(1)}" height="${nh}" rx="8" fill="${isFocal ? spec.accentBg : CARD}" stroke="${isFocal ? spec.accent : BORDER}" stroke-width="${isFocal ? '1.8' : '1.1'}" />
            <rect x="${(gx + 28).toFixed(1)}" y="${ny + 11}" width="${tagW}" height="16" rx="4" fill="${nc}" fill-opacity="0.12" />
            <text x="${(gx + 28 + tagW / 2).toFixed(1)}" y="${ny + 22.5}" text-anchor="middle" fill="${nc}" font-size="9" font-weight="700">${esc(node.tag)}</text>
            <text x="${(gx + 28).toFixed(1)}" y="${ny + 46}" fill="${INK}" font-size="15.5" font-weight="700">${esc(node.title)}</text>
            <text x="${(gx + 28).toFixed(1)}" y="${ny + nh - 13}" fill="${MUTED}" font-size="11.5">${esc(node.sub)}</text>
          </g>`;
        })
        .join('\n      ');

      const arrow =
        gi < groupCount - 1
          ? `<path id="${uid}-link-${gi}" d="M ${(gx + colW).toFixed(1)} 364 L ${(gx + colW + gap).toFixed(1)} 364" stroke="${spec.accent}" stroke-width="2.2" stroke-dasharray="5 4" class="v-flow" marker-end="url(#${uid}-arr)" />
             <circle r="3.4" fill="${spec.accent}"><animateMotion dur="2s" begin="${(gi * 0.4).toFixed(1)}s" repeatCount="indefinite"><mpath href="#${uid}-link-${gi}" /></animateMotion></circle>`
          : '';

      return `<g class="v-up-${Math.min(4, gi + 2)}">
        <rect x="${gx.toFixed(1)}" y="178" width="${colW.toFixed(1)}" height="376" rx="12" fill="#F4F4F1" stroke="${BORDER}" stroke-width="1" />
        <text x="${(gx + 18).toFixed(1)}" y="201" fill="#3F3F46" font-size="11.5" font-weight="700" letter-spacing="0.4">${esc(grp.label)}</text>
        ${nodesSvg}
      </g>
      ${arrow}`;
    })
    .join('\n  ');

  const statsSvg = spec.stats
    .map((st, i) => {
      const sx = 64 + i * 292;
      return `<g filter="url(#${uid}-sh)">
        <rect x="${sx}" y="578" width="272" height="74" rx="10" fill="${CARD}" stroke="${BORDER}" stroke-width="1.1" />
        <rect x="${sx}" y="578" width="4" height="74" rx="2" fill="${spec.accent}" />
        <text x="${sx + 20}" y="605" fill="${SUBTLE}" font-size="10.5" font-weight="700" class="mono">${esc(st.k)}</text>
        <text x="${sx + 20}" y="635" fill="${INK}" font-size="19.5" font-weight="800">${esc(st.v)}</text>
      </g>`;
    })
    .join('\n  ');

  return {
    id: `vork-scene-${String(sceneNum).padStart(2, '0')}-${spec.key}-arch`,
    title: `${String(sceneNum).padStart(2, '0')} · ${spec.name} 架构全景`,
    durationMs: 4800,
    transition: 'slide-left',
    subtitle: `${spec.name}（${spec.category}）：${spec.archSubtitle}`,
    stylePreset: 'editorial-diagram',
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>${SHARED_CSS}</style>
  ${renderCanvasBase(uid, spec.accent)}
  ${renderChapterRail(chapterIdx, spec.accent)}
  <g class="v-up-1">
    <rect x="64" y="76" width="128" height="24" rx="4" fill="${spec.accentBg}" stroke="${spec.accent}" stroke-width="1.1" />
    <text x="128" y="92" text-anchor="middle" fill="${spec.accent}" font-size="10.5" font-weight="800" class="mono">${esc(spec.category)}</text>
    ${chips}
    <text x="64" y="138" fill="${INK}" font-size="33" font-weight="800" letter-spacing="-0.4">${esc(spec.archTitle)}</text>
    <text x="64" y="162" fill="${MUTED}" font-size="14">${esc(spec.tagline)}</text>
  </g>
  ${groupsSvg}
  <g class="v-up-4">${statsSvg}</g>
</svg>`,
  };
}

function renderProjectFlowScene(
  spec: IVorkProjectSpec,
  chapterIdx: number,
  sceneNum: number,
): ISceneItem {
  const uid = `ve${String(sceneNum).padStart(2, '0')}`;
  const stepCount = spec.flowSteps.length;
  const startX = 64;
  const totalW = 1152;
  const gap = 30;
  const sw = (totalW - gap * (stepCount - 1)) / stepCount;

  const stepsSvg = spec.flowSteps
    .map((step, i) => {
      const sx = startX + i * (sw + gap);
      const arrow =
        i < stepCount - 1
          ? `<path id="${uid}-fl-${i}" d="M ${(sx + sw).toFixed(1)} 296 L ${(sx + sw + gap).toFixed(1)} 296" stroke="${step.accent}" stroke-width="2.4" stroke-dasharray="5 4" class="v-flow" marker-end="url(#${uid}-arr)" />
             <circle r="3.5" fill="${step.accent}"><animateMotion dur="1.8s" begin="${(i * 0.35).toFixed(2)}s" repeatCount="indefinite"><mpath href="#${uid}-fl-${i}" /></animateMotion></circle>`
          : '';
      return `<g class="v-up-${Math.min(4, i + 2)}" filter="url(#${uid}-sh)">
        <rect x="${sx.toFixed(1)}" y="198" width="${sw.toFixed(1)}" height="196" rx="12" fill="${CARD}" stroke="${BORDER}" stroke-width="1.2" />
        <rect x="${sx.toFixed(1)}" y="198" width="${sw.toFixed(1)}" height="5" rx="2.5" fill="${step.accent}" />
        <text x="${(sx + 20).toFixed(1)}" y="232" fill="${step.accent}" font-size="11" font-weight="800" class="mono">${esc(step.code)}</text>
        <text x="${(sx + 20).toFixed(1)}" y="274" fill="${INK}" font-size="20" font-weight="800">${esc(step.title)}</text>
        <text x="${(sx + 20).toFixed(1)}" y="308" fill="${MUTED}" font-size="13">${esc(step.detail)}</text>
        <rect x="${(sx + 20).toFixed(1)}" y="356" width="${(sw - 40).toFixed(1)}" height="6" rx="3" fill="${BORDER_SOFT}" />
        <rect class="v-bar" x="${(sx + 20).toFixed(1)}" y="356" width="${(sw - 40).toFixed(1)}" height="6" rx="3" fill="${step.accent}" />
      </g>
      ${arrow}`;
    })
    .join('\n  ');

  const hlW = (1152 - 24 * (spec.highlights.length - 1)) / spec.highlights.length;
  const hlSvg = spec.highlights
    .map((hl, i) => {
      const hx = 64 + i * (hlW + 24);
      return `<g filter="url(#${uid}-sh)">
        <rect x="${hx.toFixed(1)}" y="450" width="${hlW.toFixed(1)}" height="176" rx="12" fill="${CARD}" stroke="${BORDER}" stroke-width="1.1" />
        <circle cx="${(hx + 24).toFixed(1)}" cy="482" r="4.5" fill="${spec.accent}" />
        <text x="${(hx + 38).toFixed(1)}" y="488" fill="${INK}" font-size="17" font-weight="700">${esc(hl.title)}</text>
        <line x1="${(hx + 22).toFixed(1)}" y1="508" x2="${(hx + hlW - 22).toFixed(1)}" y2="508" stroke="${BORDER_SOFT}" stroke-width="1" />
        <text x="${(hx + 22).toFixed(1)}" y="542" fill="${MUTED}" font-size="13.5">${esc(hl.desc)}</text>
      </g>`;
    })
    .join('\n  ');

  return {
    id: `vork-scene-${String(sceneNum).padStart(2, '0')}-${spec.key}-flow`,
    title: `${String(sceneNum).padStart(2, '0')} · ${spec.name} 数据流与亮点`,
    durationMs: 4600,
    transition: 'fade',
    subtitle: `${spec.flowTitle}：${spec.flowSubtitle}`,
    stylePreset: 'editorial-diagram',
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>${SHARED_CSS}</style>
  ${renderCanvasBase(uid, spec.accent)}
  ${renderChapterRail(chapterIdx, spec.accent)}
  <g class="v-up-1">
    <text x="64" y="96" fill="${spec.accent}" font-size="12" font-weight="800" class="mono">${esc(spec.name.toUpperCase())} · EXECUTION FLOW</text>
    <text x="64" y="138" fill="${INK}" font-size="33" font-weight="800" letter-spacing="-0.4">${esc(spec.flowTitle)}</text>
    <text x="64" y="166" fill="${MUTED}" font-size="14">${esc(spec.flowSubtitle)}</text>
  </g>
  ${stepsSvg}
  <text x="64" y="430" fill="${SUBTLE}" font-size="11" font-weight="700" letter-spacing="0.8">核心工程亮点</text>
  <g class="v-up-4">${hlSvg}</g>
</svg>`,
  };
}

function renderSummaryScene(): ISceneItem {
  const uid = 've19';
  const pillars = [
    {
      x: 64,
      color: CH_UI,
      bg: '#EFF6FF',
      tag: 'UI LIBRARY',
      title: 'vork-ui',
      metric: '4 个消费应用',
      desc: '零依赖 Vue 3 组件库，统一亮暗主题令牌与 AI 对话组件',
    },
    {
      x: 456,
      color: CH_API,
      bg: '#FFF7ED',
      tag: 'UNIFIED API',
      title: 'vork-server',
      metric: '4 个调用端',
      desc: 'NestJS + PostgreSQL 统一后端，已完全解耦外部业务包',
    },
    {
      x: 848,
      color: '#3F3F46',
      bg: '#F4F4F5',
      tag: 'STANDALONE',
      title: 'wisp / agent-daily',
      metric: '2 个独立项目',
      desc: '桌面代理客户端与机器人日刊归档站，零跨仓耦合',
    },
  ];

  const cards = pillars
    .map(
      (p, i) => `<g class="v-up-${i + 2}" filter="url(#${uid}-sh)">
    <rect x="${p.x}" y="200" width="368" height="232" rx="12" fill="${CARD}" stroke="${BORDER}" stroke-width="1.2" />
    <rect x="${p.x}" y="200" width="368" height="5" rx="2.5" fill="${p.color}" />
    <rect x="${p.x + 22}" y="226" width="96" height="20" rx="4" fill="${p.bg}" />
    <text x="${p.x + 70}" y="240" text-anchor="middle" fill="${p.color}" font-size="10" font-weight="800" class="mono">${p.tag}</text>
    <text x="${p.x + 22}" y="286" fill="${INK}" font-size="25" font-weight="800">${esc(p.title)}</text>
    <text x="${p.x + 22}" y="322" fill="${p.color}" font-size="17" font-weight="700">${esc(p.metric)}</text>
    <text x="${p.x + 22}" y="366" fill="${MUTED}" font-size="13">${esc(p.desc)}</text>
    <rect class="v-bar" x="${p.x + 22}" y="398" width="324" height="6" rx="3" fill="${p.color}" />
  </g>`,
    )
    .join('\n  ');

  const kpis = [
    { k: 'REPOSITORIES', v: '9 个项目' },
    { k: 'STORYBOARD', v: '20 幕连贯解说' },
    { k: 'SHARED PACKAGE', v: '仅 vork-ui' },
    { k: 'BACKEND HUB', v: '单一 vork-server API' },
  ]
    .map((item, i) => {
      const kx = 64 + i * 292;
      return `<g filter="url(#${uid}-sh)">
        <rect x="${kx}" y="478" width="272" height="102" rx="10" fill="${CARD}" stroke="${BORDER}" />
        <text x="${kx + 22}" y="514" fill="${SUBTLE}" font-size="11" font-weight="700" class="mono">${item.k}</text>
        <text x="${kx + 22}" y="552" fill="${INK}" font-size="24" font-weight="800">${item.v}</text>
      </g>`;
    })
    .join('\n  ');

  return {
    id: 'vork-scene-19-summary',
    title: '19 · 生态架构总结',
    durationMs: 5500,
    transition: 'zoom',
    subtitle:
      '总结：以 vork-ui 与 vork-server 为核心支撑，9 个项目职责清晰、低耦合协作，每个项目均已输出独立的动态 SVG 架构图。',
    stylePreset: 'editorial-diagram',
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>${SHARED_CSS}</style>
  ${renderCanvasBase(uid, PRIMARY)}
  ${renderChapterRail(10, PRIMARY)}
  <g class="v-up-1">
    <text x="64" y="96" fill="${PRIMARY}" font-size="12" font-weight="800" class="mono">ARCHITECTURE SUMMARY</text>
    <text x="64" y="142" fill="${INK}" font-size="36" font-weight="800" letter-spacing="-0.5">极简边界 · 清晰分工 · 独立演进</text>
    <text x="64" y="170" fill="${MUTED}" font-size="14.5">所有跨仓依赖收敛为 UI 组件库与统一 HTTP API，日常维护心智极低</text>
  </g>
  ${cards}
  <g class="v-up-4">${kpis}</g>
  <text x="640" y="644" text-anchor="middle" fill="${SUBTLE}" font-size="12.5" class="mono">VORK · SERVER · MOTIONSVG STUDIO TEMPLATE</text>
</svg>`,
  };
}

export const VORK_PROJECT_SPECS: IVorkProjectSpec[] = [
  {
    key: 'vork-ui',
    name: 'vork-ui',
    category: 'UI LIBRARY',
    accent: PRIMARY,
    accentBg: PRIMARY_BG,
    tagline: '零依赖 Vue 3 组件库（npm: vork-ui v1.1.1）与 VitePress 文档站（ui.vorkweb.cn）',
    deps: [{ label: '零依赖', color: CH_UI }],
    stats: [
      { k: 'VERSION', v: 'v1.1.1' },
      { k: 'CONSUMERS', v: '4 个前端应用' },
      { k: 'DOCS SITE', v: 'ui.vorkweb.cn' },
      { k: 'RUNTIME DEPS', v: '0 依赖' },
    ],
    archTitle: 'vork-ui：Monorepo 与组件架构',
    archSubtitle:
      'packages/ui 维护组件源码、设计令牌、AI 对话组件与动效图标，apps/docs 构建 VitePress 文档站。',
    archGroups: [
      {
        label: 'packages/ui · 组件库',
        nodes: [
          { tag: 'ENTRY', title: 'vork-ui (npm)', sub: '亮暗双主题 · 可折叠应用壳层' },
          { tag: 'TOKENS', title: 'tokens & styles', sub: 'copy-tokens.mjs 自动同步令牌' },
          { tag: 'UI', title: 'components / ai / icons', sub: '通用组件、AI 对话与动效 SVG' },
        ],
      },
      {
        label: 'apps/docs · 文档与部署',
        nodes: [
          { tag: 'DOCS', title: 'VitePress 站点', sub: 'guide · components · composables' },
          { tag: 'DEPLOY', title: '自动化静态发布', sub: 'deploy-release.py · nginx' },
          { tag: 'HOST', title: 'ui.vorkweb.cn', sub: '在线演示与 API 文档' },
        ],
      },
      {
        label: '下游消费应用',
        nodes: [
          { tag: 'APP', title: 'motionsvg-studio', sub: '^1.1.0 创作工作台' },
          { tag: 'APP', title: 'vork-admin / blog / tool', sub: '已统一升级至 ^1.1.1' },
        ],
      },
    ],
    flowTitle: '从设计令牌到多应用一致体验',
    flowSubtitle:
      '通过令牌脚本构建 CSS 变量与组件包，一次发布即可驱动四个前端应用的视觉与交互一致性。',
    flowSteps: [
      { code: 'STEP 01', title: '令牌构建', detail: 'tokens → CSS 变量与亮暗主题', accent: CH_UI },
      {
        code: 'STEP 02',
        title: '组件打包',
        detail: 'Vite lib 构建 + d.ts 导出',
        accent: '#2563EB',
      },
      { code: 'STEP 03', title: '文档同步', detail: 'VitePress 发布 ui.vorkweb.cn', accent: CH_WS },
      {
        code: 'STEP 04',
        title: '多端消费',
        detail: 'Admin / Blog / Tool / MotionSVG',
        accent: INK,
      },
    ],
    highlights: [
      {
        title: '真正零运行时依赖',
        desc: '体积轻巧、tree-shaking 友好，不会给下游应用带来额外包冲突。',
      },
      {
        title: '内置 AI & 动效图标',
        desc: '提供对话流组件与静态/动效 SVG 图标，直接支撑现代 AI 应用。',
      },
      { title: '可原子回滚的部署', desc: '配合 deploy-release.py 归档校验与 nginx 原子切换版本。' },
    ],
  },
  {
    key: 'vork-server',
    name: 'vork-server',
    category: 'BACKEND API',
    accent: CH_API,
    accentBg: '#FFF7ED',
    tagline: '统一后端 API 服务（https://api.vorkweb.cn），NestJS + PostgreSQL + 内聚业务模块',
    deps: [{ label: 'server-core', color: CH_WS }],
    stats: [
      { k: 'ENDPOINT', v: 'api.vorkweb.cn' },
      { k: 'STACK', v: 'NestJS + PG' },
      { k: 'MODULES', v: '12 个业务模块' },
      { k: 'WORKSPACE', v: 'server-core' },
    ],
    archTitle: 'vork-server：统一后端服务模块全景',
    archSubtitle:
      'eat-what 后端逻辑已直接内聚，并新增 files 与 miniapp 模块，提供单一清晰的 API 边界。',
    archGroups: [
      {
        label: '调用端入口',
        nodes: [
          { tag: 'WEB', title: 'Admin / Blog / Tool', sub: '开发代理 /api → api.vorkweb.cn' },
          { tag: 'WEAPP', title: 'pick-one 小程序', sub: 'HTTPS 直连 /api/v1' },
        ],
      },
      {
        label: 'apps/api · NestJS 模块',
        nodes: [
          { tag: 'CORE', title: 'auth · blog · media · system', sub: '认证鉴权、内容与分析统计' },
          {
            tag: 'AI',
            title: 'ai · jev · http-proxy · network',
            sub: '模型网关、Jev 中转与网络工具',
          },
          { tag: 'BIZ', title: 'eat-what · files · miniapp', sub: '内聚餐馆决策、文件与小程序' },
        ],
      },
      {
        label: '共享层与存储',
        nodes: [
          { tag: 'WS', title: 'server-core', sub: '仓内共享服务端能力包', accent: CH_WS },
          {
            tag: 'DB',
            title: 'PostgreSQL + Deploy',
            sub: 'Drizzle / SQL 迁移与 systemd',
            accent: CH_WS,
          },
        ],
      },
    ],
    flowTitle: '统一响应契约与中转安全链路',
    flowSubtitle: '所有请求经过全局异常过滤与响应封装，外部模型与 Jev 请求经服务端密钥隔离转发。',
    flowSteps: [
      { code: 'STEP 01', title: '网关接入', detail: 'Fastify + CORS + 来源校验', accent: CH_API },
      {
        code: 'STEP 02',
        title: '鉴权与模块',
        detail: 'NestJS Guard / 业务 Service',
        accent: CH_UI,
      },
      { code: 'STEP 03', title: '共享能力', detail: 'server-core 与 PG 查询', accent: CH_WS },
      { code: 'STEP 04', title: '统一解包', detail: 'success/code/data/timestamp', accent: INK },
    ],
    highlights: [
      {
        title: '零外部业务包耦合',
        desc: '彻底移除 @vork/eat-what-core 依赖，后端源码全部就地维护。',
      },
      { title: 'jev 反向依赖已清零', desc: 'jevSystemOneUrl 直接由 server-core 统一提供。' },
      { title: '契约极简清晰', desc: '不再对外发布多余 SDK 包，前后端演进更轻快。' },
    ],
  },
  {
    key: 'vork-admin',
    name: 'vork-admin',
    category: 'ADMIN SPA',
    accent: PRIMARY,
    accentBg: PRIMARY_BG,
    tagline: 'Vue 3 + Vite + Pinia + TanStack Table/Query 统一内容与权限管理后台',
    deps: [
      { label: 'vork-ui', color: CH_UI },
      { label: 'vork-server API', color: CH_API },
    ],
    stats: [
      { k: 'FRAMEWORK', v: 'Vue 3 + Vite' },
      { k: 'DATA', v: 'Vue Query + Table' },
      { k: 'UI LIB', v: 'vork-ui ^1.1.1' },
      { k: 'API', v: '/api/v1' },
    ],
    archTitle: 'vork-admin：后台壳层与 RBAC 视图',
    archSubtitle: '涵盖仪表盘、文章编辑、媒体 SVG 管理、AI 网关、访问分析及完整 RBAC 权限体系。',
    archGroups: [
      {
        label: '壳层与视图',
        nodes: [
          { tag: 'SHELL', title: 'Admin Shell', sub: '侧边栏 · 顶栏 · 命令面板' },
          { tag: 'CMS', title: 'articles / editor / media', sub: '内容创作与 SVG 素材管理' },
          { tag: 'RBAC', title: 'users / roles / menus / ai', sub: '权限配置与 AI 网关会话' },
        ],
      },
      {
        label: '状态与请求层',
        nodes: [
          { tag: 'ROUTER', title: 'vue-router + Pinia', sub: 'auth-store · ui-store' },
          { tag: 'DATA', title: 'TanStack Query / Table', sub: '分页全量拉取与筛选排序' },
          { tag: 'HTTP', title: 'src/api/client.ts', sub: '统一解包响应与错误提示' },
        ],
      },
      {
        label: '外部依赖',
        nodes: [
          { tag: 'UI', title: 'vork-ui ^1.1.1', sub: '已升级对齐最新组件库', accent: CH_UI },
          { tag: 'API', title: 'vork-server 后端', sub: '默认代理 api.vorkweb.cn', accent: CH_API },
        ],
      },
    ],
    flowTitle: '从登录鉴权到数据列表的完整闭环',
    flowSubtitle:
      '通过同源 /api 代理屏蔽跨域复杂度，配合 Vue Query 缓存与表格本地筛选实现秒级响应。',
    flowSteps: [
      {
        code: 'STEP 01',
        title: '登录与路由',
        detail: 'auth-store 校验菜单权限',
        accent: '#1E40AF',
      },
      {
        code: 'STEP 02',
        title: '分页拉取',
        detail: 'pageIndex / pageSize 逐页读取',
        accent: CH_UI,
      },
      { code: 'STEP 03', title: '响应解包', detail: '失败消息直接呈现服务端提示', accent: CH_API },
      { code: 'STEP 04', title: '表格交互', detail: '搜索、统计与确认弹窗闭环', accent: CH_WS },
    ],
    highlights: [
      {
        title: 'AI 网关与分析一体化',
        desc: '在一个后台内完成文章发布、SVG 管理、站点访问分析与 AI 配置。',
      },
      {
        title: '开发体验统一',
        desc: '通过 BLOG_API_PROXY_TARGET 灵活切换本地或线上 vork-server。',
      },
      { title: 'vork-ui 统一版本', desc: '已从 1.0.0 升级到 ^1.1.1，与 MotionSVG 共享组件能力。' },
    ],
  },
  {
    key: 'vork-blog',
    name: 'vork-blog',
    category: 'BLOG & LEARN',
    accent: '#C2410C',
    accentBg: PRIMARY_BG,
    tagline: '个人技术博客与 Agent 工程学习站，融合静态 Markdown 内容管线与动态 API 文章',
    deps: [
      { label: 'vork-ui', color: CH_UI },
      { label: 'vork-server API', color: CH_API },
    ],
    stats: [
      { k: 'CONTENT', v: 'MD + HTML' },
      { k: 'SEARCH', v: 'Global Search' },
      { k: 'UI LIB', v: 'vork-ui ^1.1.1' },
      { k: 'SITE', v: 'Blog + Learn' },
    ],
    archTitle: 'vork-blog：内容管线与阅读外壳',
    archSubtitle: '结合本地 agent-engineering / agent-route 专题文档与 vork-server 动态文章接口。',
    archGroups: [
      {
        label: '内容与静态资源',
        nodes: [
          { tag: 'MD', title: 'src/content/', sub: 'agent-engineering · route · learn' },
          { tag: 'SCRIPT', title: 'prepare 预处理脚本', sub: 'prepare-agent-engineering.mjs' },
          { tag: 'PUBLIC', title: '主题与专题 SVG', sub: '40+ 学习与面试图示资源' },
        ],
      },
      {
        label: 'Vue 3 阅读应用',
        nodes: [
          { tag: 'SHELL', title: 'ReadingShell & Prose', sub: '沉浸式阅读与全局检索' },
          { tag: 'VIEWS', title: 'posts / archives / learn', sub: '文章、合集、路线图与作品' },
          { tag: 'API', title: 'posts.ts & analytics', sub: '动态拉取与访问上报' },
        ],
      },
      {
        label: '生态依赖',
        nodes: [
          { tag: 'UI', title: 'vork-ui ^1.1.1', sub: '亮暗主题与基础组件', accent: CH_UI },
          { tag: 'API', title: 'vork-server 后端', sub: '文章、媒体与分析接口', accent: CH_API },
        ],
      },
    ],
    flowTitle: '静态专题与动态博客的双轨渲染',
    flowSubtitle:
      'Markdown 经 marked + DOMPurify 安全渲染并配合 highlight.js 高亮，同时兼容独立 HTML 专题页。',
    flowSteps: [
      {
        code: 'STEP 01',
        title: '内容准备',
        detail: '预处理专题 Markdown 与资源',
        accent: '#0F766E',
      },
      { code: 'STEP 02', title: '安全渲染', detail: 'marked + DOMPurify + hljs', accent: CH_UI },
      {
        code: 'STEP 03',
        title: '动态融合',
        detail: '请求 vork-server 获取最新博文列表',
        accent: CH_API,
      },
      { code: 'STEP 04', title: '统计上报', detail: '记录站点访问与页面热度', accent: CH_WS },
    ],
    highlights: [
      { title: '长文阅读体验打磨', desc: '自带 EngineerRail 目录导览、全局搜索与亮暗自适应排版。' },
      { title: '丰富的 SVG 学习资产', desc: '沉淀 Agent Engineering 与 vork-bot 面试专题架构图。' },
      { title: 'XSS 安全防护', desc: '所有 Markdown 与富文本输出均经过 DOMPurify 清洗。' },
    ],
  },
  {
    key: 'vork-tool',
    name: 'vork-tool',
    category: 'WEB TOOLBOX',
    accent: PRIMARY,
    accentBg: PRIMARY_BG,
    tagline: 'Vue 3 在线工具站，本地纯浏览器计算 + Web Worker 沙箱 + vork-server 远端代理',
    deps: [
      { label: 'vork-ui', color: CH_UI },
      { label: 'vork-server API', color: CH_API },
    ],
    stats: [
      { k: 'FRAMEWORK', v: 'Vue 3 + Vite' },
      { k: 'SANDBOX', v: 'JS + Pyodide' },
      { k: 'UI LIB', v: 'vork-ui ^1.1.1' },
      { k: 'API', v: 'vork-server /api' },
    ],
    archTitle: 'vork-tool：本地工具 + Worker 运行时',
    archSubtitle:
      '浏览器专属工具收拢在 src/browser，代码运行隔离在 Web Worker，远端代理直连 vork-server。',
    archGroups: [
      {
        label: '目录与页面',
        nodes: [
          { tag: 'REG', title: 'catalog.ts & panels.ts', sub: '工具注册中心与分类检索' },
          { tag: 'VIEW', title: 'tool-page & special-panel', sub: '卡片导航与专属工具面板' },
          { tag: 'LAB', title: 'jev-playground.vue', sub: '交互式实验与调试面板' },
        ],
      },
      {
        label: '本地计算与沙箱',
        nodes: [
          { tag: 'LOCAL', title: 'src/browser/*', sub: 'SQL / 正则 / PDF / QR / 转换' },
          { tag: 'WORKER', title: 'JS & Python Worker', sub: 'Pyodide 浏览器端执行隔离' },
          { tag: 'FEAT', title: 'src/features/*', sub: 'agent · http · jev · network' },
        ],
      },
      {
        label: '生态依赖',
        nodes: [
          { tag: 'UI', title: 'vork-ui ^1.1.1', sub: '界面壳层与控件', accent: CH_UI },
          { tag: 'API', title: 'vork-server /api', sub: '远程代理与访问统计', accent: CH_API },
        ],
      },
    ],
    flowTitle: '本地优先计算，必要时才走远端代理',
    flowSubtitle:
      '大多数格式化、加解密与代码运行完全在浏览器本地完成，只有跨域网络或 AI 能力请求 vork-server。',
    flowSteps: [
      { code: 'STEP 01', title: '目录调度', detail: '按路由加载对应工具面板', accent: '#3730A3' },
      { code: 'STEP 02', title: '本地计算', detail: '浏览器原生 API 与纯算法', accent: CH_UI },
      { code: 'STEP 03', title: '沙箱运行', detail: 'Web Worker 隔离 JS / Python', accent: CH_WS },
      {
        code: 'STEP 04',
        title: '远端代理',
        detail: '跨域 HTTP / Jev / 统计走 vork-server',
        accent: CH_API,
      },
    ],
    highlights: [
      { title: '隐私友好本地计算', desc: '敏感文本、JWT、SQL 无需上传服务器，响应零网络延迟。' },
      { title: '浏览器端 Python 运行', desc: '基于 Pyodide + Worker 隔离，避免卡死主线程。' },
      {
        title: '清晰的目录与特征分层',
        desc: 'browser / features / tools 三层各司其职，扩展新工具成本低。',
      },
    ],
  },
  {
    key: 'pick-one',
    name: 'pick-one',
    category: 'MINI PROGRAM',
    accent: '#D97706',
    accentBg: '#FFFBEB',
    tagline: 'Taro 4.3 + Vue 3 微信小程序（选一个就好），Eat What / Verdict / Answers 三页协同',
    deps: [{ label: 'vork-server API', color: CH_API }],
    stats: [
      { k: 'PLATFORM', v: 'WeChat Taro 4.3' },
      { k: 'SHARED', v: '内联 src/shared/' },
      { k: 'PAGES', v: 'Eat / Verdict / Answers' },
      { k: 'BACKEND', v: '直连 vork-server' },
    ],
    archTitle: 'pick-one：解耦后的纯前端小程序',
    archSubtitle:
      '已移除 eat-what-core / eat-what-shared 多余包，通用规则直接内联在 src/shared/，干净直连 vork-server。',
    archGroups: [
      {
        label: '页面与组件',
        nodes: [
          { tag: 'TAB 1', title: 'Eat What (index)', sub: '定位 · 餐馆抽取 · VoteBoard' },
          { tag: 'TAB 2', title: 'Verdict', sub: '硬币 / 转盘 · use-verdict' },
          { tag: 'PAGE', title: 'Answers & 组件', sub: 'DecisionEgg · DiceBoard · Toast' },
        ],
      },
      {
        label: '业务与内联共享层',
        nodes: [
          { tag: 'LIB', title: 'src/lib/*', sub: 'api · dice · vote · verdict-jev' },
          {
            tag: 'INLINE',
            title: 'src/shared/*',
            sub: 'types · format · food · taste',
            accent: CH_WS,
          },
          { tag: 'STORE', title: '本地偏好与统计', sub: 'prefs · decision-stats（仅本地）' },
        ],
      },
      {
        label: '端能力与后端',
        nodes: [
          {
            tag: 'API',
            title: 'vork-server /api/v1',
            sub: 'eat-what/* · jev/evaluate',
            accent: CH_API,
          },
          { tag: 'WEAPP', title: '微信原生能力', sub: '定位、存储与页面分享' },
        ],
      },
    ],
    flowTitle: '从位置决策到 Jev 解读的轻量链路',
    flowSubtitle:
      '前端不保存任何模型 Key，所有餐馆查询与 Jev 解读均通过 HTTPS 请求 vork-server 代理完成。',
    flowSteps: [
      {
        code: 'STEP 01',
        title: '用户发起',
        detail: '选位置 / 抛硬币 / 转盘抽取',
        accent: '#0369A1',
      },
      {
        code: 'STEP 02',
        title: '本地过滤',
        detail: 'src/shared/ 纯规则筛选与格式化',
        accent: CH_WS,
      },
      {
        code: 'STEP 03',
        title: '请求 vork-server',
        detail: 'HTTPS 调用 eat-what 或 jev',
        accent: CH_API,
      },
      { code: 'STEP 04', title: '结果与彩蛋', detail: '展示解读文案并记录本地次数', accent: INK },
    ],
    highlights: [
      { title: '彻底告别跨仓包依赖', desc: '不再需要为了改一行类型去构建和发布 npm 包。' },
      {
        title: '隐私与 Key 隔离',
        desc: '彩蛋统计仅存微信本地，高德/LLM 密钥全部安全留在 vork-server。',
      },
      { title: '切后台状态安全', desc: '动画防重入，切后台自动取消未完成结果，避免错乱回调。' },
    ],
  },
  {
    key: 'motionsvg-studio',
    name: 'motionsvg-studio',
    category: 'SVG STUDIO',
    accent: PRIMARY,
    accentBg: PRIMARY_BG,
    tagline: 'Nuxt 3 + Vue 3 构建的 AI 矢量 SVG 动画与多场景解说视频创作工作台',
    deps: [{ label: 'vork-ui', color: CH_UI }],
    stats: [
      { k: 'FRAMEWORK', v: 'Nuxt 3 + Vue 3' },
      { k: 'MODES', v: '单 SVG / 多幕视频' },
      { k: 'EXPORT', v: 'SVG / WebM / GIF' },
      { k: 'UI LIB', v: 'vork-ui ^1.1.0' },
    ],
    archTitle: 'motionsvg-studio：创作台与模板引擎',
    archSubtitle:
      '支持自然语言生成 CSS @keyframes 动效与多幕分镜，内置安全清洗、图层开关与模板广场。',
    archGroups: [
      {
        label: '前端工作台',
        nodes: [
          { tag: 'PAGE', title: 'index & gallery', sub: '编辑器工作台 + SSR 模板广场' },
          { tag: 'STAGE', title: 'StageCanvas & Timeline', sub: '画布预览、转场与字幕时间轴' },
          { tag: 'TPL', title: 'constants/templates-*', sub: '风格预设与多幕解说模板' },
        ],
      },
      {
        label: '核心引擎与安全',
        nodes: [
          { tag: 'SAFE', title: 'svg-sanitizer.ts', sub: '拦截危险标签与脚本属性', accent: CH_WS },
          { tag: 'EXP', title: 'export-engine.ts', sub: '导出 SVG / WebM / GIF' },
          { tag: 'STATE', title: 'project & llm store', sub: '对话快照与版本回溯' },
        ],
      },
      {
        label: '服务端与 UI',
        nodes: [
          { tag: 'LLM', title: 'server/api/llm/*', sub: 'SSR 安全代理与目标校验', accent: CH_API },
          { tag: 'UI', title: 'vork-ui ^1.1.0', sub: '工作台基础组件库', accent: CH_UI },
        ],
      },
    ],
    flowTitle: '从自然语言提示词到可导出视频模板',
    flowSubtitle:
      '本套 20 幕生态解说模板及 9 张单项目独立 SVG 均直接产出在 MotionSVG Studio 仓库内。',
    flowSteps: [
      {
        code: 'STEP 01',
        title: '选择模板',
        detail: 'Gallery 广场一键载入多幕分镜',
        accent: '#9F1239',
      },
      { code: 'STEP 02', title: 'AI 编排', detail: 'LLM 或演示引擎生成 SVG 代码', accent: CH_UI },
      { code: 'STEP 03', title: '安全清洗', detail: 'DOMParser 过滤非白名单标签', accent: CH_WS },
      { code: 'STEP 04', title: '多格式导出', detail: 'SVG / WebM / GIF 一键交付', accent: CH_API },
    ],
    highlights: [
      { title: '双模式全链路打通', desc: '既能做轻量单图 SVG，也能编排几十幕连贯的架构解说。' },
      {
        title: '严格的 SSRF 与 XSS 防护',
        desc: '服务端 llm-url-guard 与前端 svg-sanitizer 双重把关。',
      },
      { title: '无 Key 也能完整体验', desc: '内置演示生成引擎与丰富的模板广场，开箱即用。' },
    ],
  },
  {
    key: 'wisp',
    name: 'wisp',
    category: 'DESKTOP PROXY',
    accent: '#B45309',
    accentBg: '#FFFBEB',
    tagline: '基于 Tauri 2 + Vue 3 + Tailwind v4 的轻量桌面代理客户端，内置 Mihomo 单核',
    deps: [{ label: '独立桌面端', color: '#115E59' }],
    stats: [
      { k: 'SHELL', v: 'Tauri 2 + Vue 3' },
      { k: 'KERNEL', v: 'Mihomo v1.19.34' },
      { k: 'PLATFORM', v: 'macOS / Windows' },
      { k: 'TUN', v: 'gVisor MTU 1500' },
    ],
    archTitle: 'wisp：Tauri + Mihomo Sidecar 架构',
    archSubtitle: '开箱内置 Mihomo 内核与 Country.mmdb，同时支持切换局域网或远端 Mihomo REST API。',
    archGroups: [
      {
        label: '前端界面 (Vue 3)',
        nodes: [
          { tag: 'UI', title: 'Tailwind v4 控制台', sub: '节点、订阅、规则与实时流量' },
          { tag: 'MODE', title: 'Rule / Global / Direct', sub: '三模式秒切与连通性检测' },
        ],
      },
      {
        label: 'Tauri Rust 桥接层',
        nodes: [
          { tag: 'TUN', title: 'TUN 虚拟网卡管理', sub: 'gVisor 协议栈 · 防 DNS 泄漏' },
          { tag: 'SYS', title: '系统代理控制', sub: 'macOS networksetup / Win sysproxy' },
        ],
      },
      {
        label: '内置内核',
        nodes: [
          {
            tag: 'CORE',
            title: 'Mihomo Sidecar',
            sub: 'Apple Silicon & Windows x64',
            accent: CH_WS,
          },
          { tag: 'GEO', title: 'Country.mmdb', sub: '内置轻量 GeoIP 规则库', accent: CH_WS },
        ],
      },
    ],
    flowTitle: '可靠的 TUN 接管与退出自动恢复',
    flowSubtitle: '开启 TUN 时自动接管系统 DNS 防止泄漏，关闭或退出应用时可靠还原原有网络配置。',
    flowSteps: [
      {
        code: 'STEP 01',
        title: '启动 Sidecar',
        detail: '拉起内置 Mihomo 与 GeoIP',
        accent: '#115E59',
      },
      { code: 'STEP 02', title: '授权接管', detail: 'setuid 授权开启 gVisor TUN', accent: CH_UI },
      {
        code: 'STEP 03',
        title: '分流代理',
        detail: '按规则 / 全局 / 直连转发流量',
        accent: CH_API,
      },
      { code: 'STEP 04', title: '退出还原', detail: '自动恢复系统 DNS 与代理设置', accent: CH_WS },
    ],
    highlights: [
      { title: '开箱即用零外部依赖', desc: '自带内核与 GeoIP 数据库，下载即用无需手动配内核。' },
      { title: 'DNS 泄漏防护完善', desc: '自动接管主网络服务 DNS，兼容 IPv6 / DHCP 场景。' },
      { title: '双模式连接灵活', desc: '既可托管本地内置内核，也可遥控远端 Mihomo API。' },
    ],
  },
  {
    key: 'agent-daily',
    name: 'agent-daily',
    category: 'CONTENT SITE',
    accent: '#C2410C',
    accentBg: PRIMARY_BG,
    tagline: '自动化归档 Grok Bot 推送消息的公开日刊看板（VitePress 静态渲染）',
    deps: [{ label: '独立静态站', color: '#A16207' }],
    stats: [
      { k: 'ENGINE', v: 'VitePress' },
      { k: 'SOURCE', v: 'Bot 直写 content/' },
      { k: 'CHANNELS', v: '早报 / 晚报 / 招聘' },
      { k: 'SYNC', v: '定时 / 事件归档' },
    ],
    archTitle: 'agent-daily：Bot 直写与静态日刊架构',
    archSubtitle:
      '将热点早报、热点晚报、招聘雷达等机器人推送按来源分类归档，通过 web/ 渲染成公开看板。',
    archGroups: [
      {
        label: '自动化输入源',
        nodes: [
          { tag: 'BOT', title: '热点早报 / 晚报', sub: '每日定时推送归档' },
          { tag: 'BOT', title: '招聘雷达 Bot', sub: '事件驱动信息汇总' },
        ],
      },
      {
        label: '内容仓库层',
        nodes: [
          { tag: 'CONTENT', title: 'content/ 目录约定', sub: 'Bot 直写结构化 Markdown' },
          { tag: 'HISTORY', title: '按来源时间归档', sub: '支持历史回溯与全文检索' },
        ],
      },
      {
        label: '展示层',
        nodes: [
          {
            tag: 'WEB',
            title: 'web/ VitePress 站点',
            sub: '极速静态生成公开日刊看板',
            accent: CH_WS,
          },
        ],
      },
    ],
    flowTitle: '从机器人推送到公开可读日刊看板',
    flowSubtitle: '零数据库、零后端运维，纯文件驱动让自动化归档与静态站点构建极其可靠。',
    flowSteps: [
      { code: 'STEP 01', title: 'Bot 推送', detail: '定时或事件触发消息生成', accent: '#A16207' },
      { code: 'STEP 02', title: '直写归档', detail: '按来源写入 content/ 目录', accent: CH_API },
      { code: 'STEP 03', title: '静态构建', detail: 'VitePress 渲染 web/ 站点', accent: CH_UI },
      { code: 'STEP 04', title: '公开浏览', detail: '读者按日期与来源查阅历史', accent: CH_WS },
    ],
    highlights: [
      { title: '零运维纯静态架构', desc: '无数据库与常驻服务，所有历史内容天然受 Git 版本管理。' },
      { title: '多 Bot 来源清晰聚合', desc: '早报、晚报、招聘雷达分区展示，检索效率高。' },
      { title: '与主业务彻底解耦', desc: '独立仓库演进，不影响任何 Vork / Vork 生产服务。' },
    ],
  },
];

export function buildVorkProjectScenes(
  spec: IVorkProjectSpec,
  chapterIdx: number,
  baseNum: number,
): [ISceneItem, ISceneItem] {
  return [
    renderProjectArchScene(spec, chapterIdx, baseNum),
    renderProjectFlowScene(spec, chapterIdx, baseNum + 1),
  ];
}

function buildAllScenes(): ISceneItem[] {
  const scenes: ISceneItem[] = [renderOverviewScene()];
  VORK_PROJECT_SPECS.forEach((spec, idx) => {
    const [arch, flow] = buildVorkProjectScenes(spec, idx + 1, idx * 2 + 1);
    scenes.push(arch, flow);
  });
  scenes.push(renderSummaryScene());
  return scenes;
}

export const VORK_ECOSYSTEM_TEMPLATE: IShowcaseTemplate = {
  id: 'vork-ecosystem-20act-explainer',
  title: 'Vork 全栈生态架构解说（20 幕编辑纸张版）',
  description:
    '暖纸白编辑部设计风格，全景三色依赖拓扑 + 9 个核心项目（每项目 2 幕）+ 总结收尾，共 20 幕连贯动画与旁白字幕。',
  prompt:
    '用 20 幕暖纸白编辑部架构图风格（深钴蓝/陶土橙/松林绿，拒绝霓虹赛博风）讲解 Vork · Server 生态：第 0 幕展示三色独立通道全景拓扑；第 1-18 幕以每项目 2 幕（架构全景 + 核心数据流与亮点）讲解 vork-ui、vork-server、vork-admin、vork-blog、vork-tool、pick-one、motionsvg-studio、wisp、agent-daily；第 19 幕收尾总结。',
  category: 'tech',
  mode: 'video',
  aspectRatio: '16:9',
  background: 'light-paper',
  stylePreset: 'editorial-diagram',
  tags: ['20 幕解说', '生态架构', '编辑纸张风', 'vork-ui'],
  scenes: buildAllScenes(),
};
