import type { IShowcaseTemplate } from '@/types/animation';

export const BATCH_C_TEMPLATES: IShowcaseTemplate[] = [
  {
    id: 'data-news-newspaper',
    title: '数据新闻：复古报纸头条与趋势图表',
    description: '参考数据新闻风：暖米报纸版面 + 红黑醒目标题 + 动态增长折线与数据印章批注。',
    prompt:
      '复刻数据新闻报纸动画风格：暖米纸底色配双线报头「DATA WEEKLY」，醒目黑红大标题与左侧红底批注条，中部嵌入 6 根墨青色对比柱与鲜红上升折线，右下角盖下红色印章「+342%」并缓慢显现。',
    category: 'data',
    mode: 'svg',
    aspectRatio: '16:9',
    background: 'light-paper',
    stylePreset: 'data-journalism',
    tags: ['数据新闻', '报纸排版', '趋势图表'],
    scenes: [
      {
        id: 'scene-news-1',
        title: '数据新闻头条图表',
        durationMs: 6000,
        transition: 'fade',
        subtitle: '',
        stylePreset: 'data-journalism',
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes barUp {
      0% { transform: scaleY(0.12); }
      100% { transform: scaleY(1); }
    }
    @keyframes lineDraw {
      0% { stroke-dashoffset: 820; }
      100% { stroke-dashoffset: 0; }
    }
    @keyframes stampHit {
      0% { transform: scale(1.4) rotate(-14deg); opacity: 0.25; }
      100% { transform: scale(1) rotate(-8deg); opacity: 1; }
    }
    .nb { transform-box: fill-box; transform-origin: bottom center; animation: barUp 0.9s cubic-bezier(0.22, 1, 0.36, 1) both; }
    .nl { stroke-dasharray: 820; animation: lineDraw 1.8s 0.4s ease-out both; }
    .stamp { transform-box: fill-box; transform-origin: center; animation: stampHit 0.6s 1.2s cubic-bezier(0.22, 1, 0.36, 1) both; }
  </style>
  <rect width="1280" height="720" fill="#f6f1e6" />
  <rect x="44" y="34" width="1192" height="652" fill="#fbf8f1" stroke="#1c1917" stroke-width="2.5" />
  <line x1="76" y1="92" x2="1204" y2="92" stroke="#1c1917" stroke-width="4" />
  <line x1="76" y1="100" x2="1204" y2="100" stroke="#1c1917" stroke-width="1.5" />
  <text x="76" y="76" fill="#1c1917" font-size="22" font-family="serif" font-weight="900" letter-spacing="4">DATA WEEKLY · 数据新闻</text>
  <text x="1204" y="76" text-anchor="end" fill="#57534e" font-size="16" font-family="monospace">ISSUE 2026-12</text>
  <text x="76" y="166" fill="#1c1917" font-size="44" font-weight="900">AI 动画生成工具采纳率一年翻了三倍</text>
  <rect x="76" y="186" width="380" height="32" rx="4" fill="#dc2626" />
  <text x="92" y="208" fill="#ffffff" font-size="16" font-weight="700">全球创作者调研 · 样本量 N = 12,480</text>
  <g stroke="rgba(28,25,23,0.12)" stroke-width="1">
    <line x1="76" y1="300" x2="1020" y2="300" />
    <line x1="76" y1="400" x2="1020" y2="400" />
    <line x1="76" y1="500" x2="1020" y2="500" />
    <line x1="76" y1="590" x2="1020" y2="590" stroke="#1c1917" stroke-width="2.5" />
  </g>
  <g>
    <rect class="nb" x="120" y="510" width="84" height="80" fill="#64748b" />
    <rect class="nb" x="268" y="468" width="84" height="122" fill="#475569" />
    <rect class="nb" x="416" y="410" width="84" height="180" fill="#0f766e" />
    <rect class="nb" x="564" y="346" width="84" height="244" fill="#0d9488" />
    <rect class="nb" x="712" y="286" width="84" height="304" fill="#ea580c" />
    <rect class="nb" x="860" y="232" width="84" height="358" fill="#dc2626" />
  </g>
  <path class="nl" d="M 162 496 L 310 452 L 458 394 L 606 326 L 754 268 L 902 214" fill="none" stroke="#1c1917" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" />
  <g class="stamp" transform="translate(1038, 300)">
    <rect x="0" y="0" width="160" height="118" rx="12" fill="none" stroke="#dc2626" stroke-width="6" />
    <text x="80" y="58" text-anchor="middle" fill="#dc2626" font-size="40" font-weight="900">+342%</text>
    <text x="80" y="92" text-anchor="middle" fill="#dc2626" font-size="16" font-weight="800">同比爆发增长</text>
  </g>
  <g fill="#57534e" font-size="16" font-family="monospace" text-anchor="middle">
    <text x="162" y="628">2024 Q4</text>
    <text x="310" y="628">2025 Q1</text>
    <text x="458" y="628">2025 Q2</text>
    <text x="606" y="628">2025 Q3</text>
    <text x="754" y="628">2025 Q4</text>
    <text x="902" y="628">2026 Q1</text>
  </g>
</svg>`,
      },
    ],
  },
  {
    id: 'city-iso-one-shot',
    title: '3D 一镜到底：城市等轴测街道与车流',
    description: '参考 3D 一镜到底风：立体街区建筑群 + 十字路口斑马线 + 彩色小车平稳行驶。',
    prompt:
      '复刻 3D 一镜到底等轴测城市街景动画：清爽灰蓝背景上铺设等轴测十字路口与白色斑马线，四周错落矗立蓝/橙/白立体几何大楼与绿色行道树，多辆精致彩色小车沿着马路车道循环平滑行驶。',
    category: 'product',
    mode: 'svg',
    aspectRatio: '16:9',
    background: 'light-paper',
    stylePreset: 'minimal-tech',
    tags: ['3D 一镜到底', '等轴测城市', '立体街景'],
    scenes: [
      {
        id: 'scene-city-1',
        title: '等轴测城市十字路口',
        durationMs: 6000,
        transition: 'fade',
        subtitle: '',
        stylePreset: 'minimal-tech',
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes driveA {
      0% { transform: translate(-180px, -90px); }
      100% { transform: translate(260px, 130px); }
    }
    @keyframes driveB {
      0% { transform: translate(220px, -110px); }
      100% { transform: translate(-220px, 110px); }
    }
    @keyframes treeSway {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.06); }
    }
    .car-a { animation: driveA 4.6s linear infinite; }
    .car-b { animation: driveB 5.2s linear infinite; }
    .tree { transform-box: fill-box; transform-origin: center; animation: treeSway 3s ease-in-out infinite; }
  </style>
  <rect width="1280" height="720" fill="#dbeafe" />
  <polygon points="640,90 1190,365 640,640 90,365" fill="#94a3b8" />
  <polygon points="280,185 1100,595 1010,640 190,230" fill="#334155" />
  <polygon points="1000,185 180,595 270,640 1090,230" fill="#334155" />
  <line x1="235" y1="208" x2="1055" y2="618" stroke="#f8fafc" stroke-width="5" stroke-dasharray="18 16" />
  <line x1="1045" y1="208" x2="225" y2="618" stroke="#f8fafc" stroke-width="5" stroke-dasharray="18 16" />
  <g>
    <polygon points="640,120 760,180 640,240 520,180" fill="#f97316" />
    <polygon points="520,180 640,240 640,360 520,300" fill="#ea580c" />
    <polygon points="760,180 640,240 640,360 760,300" fill="#c2410c" />
  </g>
  <g>
    <polygon points="390,235 490,285 390,335 290,285" fill="#f8fafc" />
    <polygon points="290,285 390,335 390,445 290,395" fill="#cbd5e1" />
    <polygon points="490,285 390,335 390,445 490,395" fill="#94a3b8" />
  </g>
  <g>
    <polygon points="890,235 990,285 890,335 790,285" fill="#38bdf8" />
    <polygon points="790,285 890,335 890,445 790,395" fill="#0284c7" />
    <polygon points="990,285 890,335 890,445 990,395" fill="#0369a1" />
  </g>
  <g class="tree">
    <circle cx="640" cy="495" r="24" fill="#22c55e" />
    <circle cx="690" cy="522" r="20" fill="#16a34a" />
    <circle cx="590" cy="522" r="20" fill="#16a34a" />
  </g>
  <g class="car-a">
    <polygon points="620,350 656,368 636,378 600,360" fill="#fde047" stroke="#1e293b" stroke-width="2" />
  </g>
  <g class="car-b">
    <polygon points="650,360 614,378 594,368 630,350" fill="#f43f5e" stroke="#1e293b" stroke-width="2" />
  </g>
  <g transform="translate(68, 56)">
    <rect x="0" y="0" width="380" height="86" rx="14" fill="rgba(15,23,42,0.88)" />
    <text x="24" y="38" fill="#ffffff" font-size="24" font-weight="800">3D 一镜到底 · 智慧街区</text>
    <text x="24" y="68" fill="#38bdf8" font-size="14" font-family="monospace">ISOMETRIC CITY · LIVE TRAFFIC</text>
  </g>
</svg>`,
      },
    ],
  },
  {
    id: 'dot-matrix-airlines',
    title: '点阵航线图：全球洲际光束连接',
    description: '参考点阵航线风：暗黑矩阵圆点背景 + 洲际发光弧线与多城实时航班脉冲。',
    prompt:
      '复刻深色点阵航线地图动画：极暗黑蓝背景铺设规则点阵世界轮廓，旧金山、纽约、伦敦、迪拜、新加坡、东京六座枢纽城市之间由暖橙与青色发光弧线动态描边连通，节点周围扩散脉冲光环并附带航线数据看板。',
    category: 'data',
    mode: 'svg',
    aspectRatio: '16:9',
    background: 'dark-grid',
    stylePreset: 'editorial-diagram',
    tags: ['点阵航线', '全球网络', '地图动画'],
    scenes: [
      {
        id: 'scene-dot-1',
        title: '点阵世界航线网络',
        durationMs: 6000,
        transition: 'fade',
        subtitle: '',
        stylePreset: 'editorial-diagram',
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes beamDraw {
      0% { stroke-dashoffset: 640; opacity: 0.25; }
      100% { stroke-dashoffset: 0; opacity: 1; }
    }
    @keyframes cityBeat {
      0%, 100% { transform: scale(1); opacity: 0.85; }
      50% { transform: scale(1.85); opacity: 0.15; }
    }
    .bm1 { stroke-dasharray: 640; animation: beamDraw 1.6s 0.1s ease-out both; }
    .bm2 { stroke-dasharray: 640; animation: beamDraw 1.6s 0.45s ease-out both; }
    .bm3 { stroke-dasharray: 640; animation: beamDraw 1.6s 0.8s ease-out both; }
    .bm4 { stroke-dasharray: 640; animation: beamDraw 1.6s 1.15s ease-out both; }
    .pulse { transform-box: fill-box; transform-origin: center; animation: cityBeat 2.2s ease-in-out infinite; }
  </style>
  <rect width="1280" height="720" fill="#070a10" />
  <g fill="rgba(148,163,184,0.22)">
    <circle cx="180" cy="240" r="4" /><circle cx="210" cy="240" r="4" /><circle cx="240" cy="240" r="4" /><circle cx="270" cy="240" r="4" />
    <circle cx="210" cy="270" r="4" /><circle cx="240" cy="270" r="4" /><circle cx="270" cy="270" r="4" /><circle cx="300" cy="270" r="4" />
    <circle cx="240" cy="300" r="4" /><circle cx="270" cy="300" r="4" /><circle cx="300" cy="300" r="4" /><circle cx="330" cy="300" r="4" />
    <circle cx="560" cy="210" r="4" /><circle cx="590" cy="210" r="4" /><circle cx="620" cy="210" r="4" />
    <circle cx="590" cy="240" r="4" /><circle cx="620" cy="240" r="4" /><circle cx="650" cy="240" r="4" />
    <circle cx="620" cy="270" r="4" /><circle cx="650" cy="270" r="4" /><circle cx="680" cy="270" r="4" />
    <circle cx="840" cy="230" r="4" /><circle cx="870" cy="230" r="4" /><circle cx="900" cy="230" r="4" /><circle cx="930" cy="230" r="4" /><circle cx="960" cy="230" r="4" />
    <circle cx="870" cy="260" r="4" /><circle cx="900" cy="260" r="4" /><circle cx="930" cy="260" r="4" /><circle cx="960" cy="260" r="4" /><circle cx="990" cy="260" r="4" />
    <circle cx="900" cy="290" r="4" /><circle cx="930" cy="290" r="4" /><circle cx="960" cy="290" r="4" /><circle cx="990" cy="290" r="4" /><circle cx="1020" cy="290" r="4" />
    <circle cx="920" cy="400" r="4" /><circle cx="950" cy="400" r="4" /><circle cx="980" cy="400" r="4" />
    <circle cx="950" cy="430" r="4" /><circle cx="980" cy="430" r="4" /><circle cx="1010" cy="430" r="4" />
  </g>
  <g fill="none" stroke-width="3.5" stroke-linecap="round">
    <path class="bm1" d="M 210 270 Q 400 110 590 210" stroke="#f97316" />
    <path class="bm2" d="M 590 210 Q 740 120 900 260" stroke="#22d3ee" />
    <path class="bm3" d="M 590 210 Q 730 340 950 430" stroke="#f97316" />
    <path class="bm4" d="M 950 430 Q 1030 340 1050 280" stroke="#34d399" />
  </g>
  <circle class="pulse" cx="210" cy="270" r="14" fill="none" stroke="#f97316" stroke-width="2" />
  <circle cx="210" cy="270" r="7" fill="#f97316" />
  <circle class="pulse" cx="590" cy="210" r="14" fill="none" stroke="#22d3ee" stroke-width="2" />
  <circle cx="590" cy="210" r="7" fill="#22d3ee" />
  <circle class="pulse" cx="950" cy="430" r="14" fill="none" stroke="#f97316" stroke-width="2" />
  <circle cx="950" cy="430" r="7" fill="#f97316" />
  <circle class="pulse" cx="1050" cy="280" r="14" fill="none" stroke="#34d399" stroke-width="2" />
  <circle cx="1050" cy="280" r="7" fill="#34d399" />
  <text x="84" y="96" fill="#fb923c" font-size="14" font-family="monospace" font-weight="700">DOT-MATRIX GLOBAL ROUTES</text>
  <text x="84" y="142" fill="#f8fafc" font-size="38" font-weight="800">全球洲际航线点阵光束网络</text>
  <g transform="translate(84, 570)">
    <rect x="0" y="0" width="260" height="84" rx="16" fill="#141821" stroke="rgba(249,115,22,0.4)" />
    <text x="24" y="34" fill="#94a3b8" font-size="13" font-family="monospace">ACTIVE CORRIDORS</text>
    <text x="24" y="66" fill="#fb923c" font-size="28" font-weight="900">128 航线</text>
    <rect x="284" y="0" width="260" height="84" rx="16" fill="#141821" stroke="rgba(34,211,238,0.4)" />
    <text x="308" y="34" fill="#94a3b8" font-size="13" font-family="monospace">AVG FLIGHT TIME</text>
    <text x="308" y="66" fill="#22d3ee" font-size="28" font-weight="900">8.4 hrs</text>
  </g>
</svg>`,
      },
    ],
  },
  {
    id: 'globe-flight-3d',
    title: '3D 航线地球仪：跨洋弧线飞行演示',
    description: '参考 3D 航线地球仪风：经纬球体阴影 + 弧形光束跨洋航线 + 飞机图标沿球面掠过。',
    prompt:
      '复刻 3D 航线地球仪动画：深蓝太空径向背景中放置一颗带大气层光晕与经纬线的立体地球球体，一条暖橙色高空弧线从欧洲跨越欧亚大陆连向新加坡与东京，金色航行光点沿轨迹循环飞跃。',
    category: 'product',
    mode: 'svg',
    aspectRatio: '16:9',
    background: 'midnight',
    stylePreset: 'minimal-tech',
    tags: ['3D 地球仪', '航线飞行', '空间视觉'],
    scenes: [
      {
        id: 'scene-globe-1',
        title: '3D 航线地球仪',
        durationMs: 6000,
        transition: 'fade',
        subtitle: '',
        stylePreset: 'minimal-tech',
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes arcDraw {
      0% { stroke-dashoffset: 620; }
      100% { stroke-dashoffset: 0; }
    }
    @keyframes haloPulse {
      0%, 100% { opacity: 0.45; }
      50% { opacity: 0.85; }
    }
    .flight { stroke-dasharray: 620; animation: arcDraw 2.6s ease-out infinite; }
    .atmo { animation: haloPulse 3.6s ease-in-out infinite; }
  </style>
  <defs>
    <radialGradient id="oceanSphere" cx="38%" cy="32%" r="68%">
      <stop offset="0%" stop-color="#1d4ed8" />
      <stop offset="55%" stop-color="#0f2857" />
      <stop offset="100%" stop-color="#060d1f" />
    </radialGradient>
    <radialGradient id="atmoGlow" cx="50%" cy="50%" r="50%">
      <stop offset="72%" stop-color="rgba(56,189,248,0.28)" />
      <stop offset="100%" stop-color="rgba(56,189,248,0)" />
    </radialGradient>
  </defs>
  <rect width="1280" height="720" fill="#050811" />
  <circle class="atmo" cx="640" cy="360" r="286" fill="url(#atmoGlow)" />
  <circle cx="640" cy="360" r="236" fill="url(#oceanSphere)" stroke="#38bdf8" stroke-width="2" />
  <g stroke="rgba(125,211,252,0.2)" stroke-width="1.5" fill="none">
    <ellipse cx="640" cy="360" rx="236" ry="86" />
    <ellipse cx="640" cy="360" rx="236" ry="160" />
    <ellipse cx="640" cy="360" rx="92" ry="236" />
    <ellipse cx="640" cy="360" rx="176" ry="236" />
    <line x1="640" y1="124" x2="640" y2="596" />
    <line x1="404" y1="360" x2="876" y2="360" />
  </g>
  <path d="M 505 255 Q 555 215 620 245 Q 600 315 530 310 Z" fill="rgba(52,211,153,0.45)" />
  <path d="M 650 265 Q 760 220 825 320 Q 765 395 690 365 Z" fill="rgba(52,211,153,0.45)" />
  <path d="M 725 415 Q 785 405 805 465 Q 755 495 720 455 Z" fill="rgba(52,211,153,0.38)" />
  <path class="flight" d="M 540 272 Q 640 120 760 310" fill="none" stroke="#f97316" stroke-width="5" stroke-linecap="round" />
  <path class="flight" d="M 760 310 Q 795 365 765 442" fill="none" stroke="#fde047" stroke-width="4" stroke-linecap="round" />
  <circle cx="540" cy="272" r="8" fill="#fde047" />
  <circle cx="760" cy="310" r="9" fill="#f97316" />
  <circle cx="765" cy="442" r="8" fill="#34d399" />
  <g transform="translate(84, 72)">
    <text x="0" y="0" fill="#fb923c" font-size="14" font-family="monospace" font-weight="700">3D ORBITAL GLOBE</text>
    <text x="0" y="48" fill="#f8fafc" font-size="38" font-weight="800">跨洋航线立体地球仪</text>
  </g>
</svg>`,
      },
    ],
  },
];
