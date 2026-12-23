import type { IShowcaseTemplate } from '@/types/animation';

export const MORE_SHOWCASE_TEMPLATES: IShowcaseTemplate[] = [
  {
    id: 'stickman-pomodoro-guide',
    title: '火柴人动画：番茄工作法专注循环',
    description: '暖米白板风火柴人科普：25 分钟深度专注计时圆环 + 挥手伸展休息节奏演绎。',
    prompt:
      '用暖米纸张手绘火柴人动画展示番茄工作法：左侧可爱简洁的火柴人坐在书桌前专注敲代码（头部轻点、手臂敲击），中间暖橙色 25:00 番茄倒计时圆环顺时针描边推进，右侧 5 分钟休息卡展示伸展放松的火柴人与绿色勾选状态。',
    category: 'edu',
    mode: 'svg',
    aspectRatio: '16:9',
    background: 'light-paper',
    stylePreset: 'marker-sketch',
    tags: ['火柴人动画', '效率科普', '手绘风'],
    scenes: [
      {
        id: 'scene-stick-1',
        title: '火柴人番茄专注循环',
        durationMs: 6000,
        transition: 'fade',
        subtitle: '',
        stylePreset: 'marker-sketch',
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes timerSweep {
      0% { stroke-dashoffset: 502; }
      100% { stroke-dashoffset: 84; }
    }
    @keyframes headNod {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(5px); }
    }
    @keyframes armType {
      0%, 100% { transform: rotate(0deg); }
      50% { transform: rotate(-10deg); }
    }
    @keyframes armStretch {
      0%, 100% { transform: rotate(0deg); }
      50% { transform: rotate(-14deg); }
    }
    @keyframes badgePop {
      0% { opacity: 0.25; transform: translateY(10px); }
      100% { opacity: 1; transform: translateY(0); }
    }
    .pomo-ring { stroke-dasharray: 502; animation: timerSweep 3.2s cubic-bezier(0.22, 1, 0.36, 1) both; }
    .stick-head { animation: headNod 1.4s ease-in-out infinite; }
    .stick-arm-l { transform-box: view-box; transform-origin: 230px 390px; animation: armType 0.7s ease-in-out infinite; }
    .stick-arm-r { transform-box: view-box; transform-origin: 1030px 380px; animation: armStretch 1.8s ease-in-out infinite; }
    .step-badge { animation: badgePop 0.7s 0.4s ease-out both; }
  </style>
  <rect width="1280" height="720" fill="#faf6ee" />
  <rect x="84" y="54" width="218" height="16" rx="8" fill="rgba(249,115,22,0.28)" />
  <text x="84" y="96" fill="#1c1917" font-size="40" font-family="sans-serif" font-weight="800">火柴人动画：番茄工作法专注循环</text>
  <text x="84" y="132" fill="#57534e" font-size="18" font-family="monospace">25 MIN DEEP FOCUS → 5 MIN ACTIVE RECOVERY</text>
  <g transform="translate(84, 184)">
    <rect x="0" y="0" width="330" height="430" rx="22" fill="#ffffff" stroke="#1c1917" stroke-width="3" />
    <rect x="28" y="26" width="126" height="32" rx="16" fill="#fff7ed" stroke="#f97316" stroke-width="2" />
    <text x="91" y="47" text-anchor="middle" fill="#c2410c" font-size="14" font-weight="700">STEP 01 · 专注</text>
    <line x1="54" y1="340" x2="276" y2="340" stroke="#1c1917" stroke-width="4" stroke-linecap="round" />
    <rect x="176" y="294" width="76" height="46" rx="6" fill="#e0f2fe" stroke="#1c1917" stroke-width="3" />
    <line x1="194" y1="312" x2="234" y2="312" stroke="#0284c7" stroke-width="3" stroke-linecap="round" />
    <line x1="194" y1="326" x2="224" y2="326" stroke="#f97316" stroke-width="3" stroke-linecap="round" />
  </g>
  <g stroke="#1c1917" stroke-width="5" stroke-linecap="round" fill="none">
    <circle class="stick-head" cx="230" cy="340" r="24" fill="#ffffff" />
    <line x1="230" y1="364" x2="230" y2="452" />
    <line class="stick-arm-l" x1="230" y1="390" x2="276" y2="424" />
    <line x1="230" y1="452" x2="200" y2="520" />
    <line x1="230" y1="452" x2="262" y2="520" />
  </g>
  <g transform="translate(475, 184)">
    <rect x="0" y="0" width="330" height="430" rx="22" fill="#1c1917" />
    <text x="165" y="54" text-anchor="middle" fill="#fdba74" font-size="15" font-family="monospace" font-weight="700">POMODORO TIMER</text>
    <circle cx="165" cy="215" r="80" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="14" />
    <circle class="pomo-ring" cx="165" cy="215" r="80" fill="none" stroke="#f97316" stroke-width="14" stroke-linecap="round" transform="rotate(-90 165 215)" />
    <text x="165" y="226" text-anchor="middle" fill="#ffffff" font-size="38" font-family="monospace" font-weight="800">25:00</text>
    <rect class="step-badge" x="58" y="346" width="214" height="44" rx="22" fill="rgba(249,115,22,0.2)" stroke="#f97316" stroke-width="1.5" />
    <text x="165" y="374" text-anchor="middle" fill="#fed7aa" font-size="16" font-weight="700">屏蔽干扰 · 单任务冲刺</text>
  </g>
  <g transform="translate(866, 184)">
    <rect x="0" y="0" width="330" height="430" rx="22" fill="#ffffff" stroke="#1c1917" stroke-width="3" />
    <rect x="28" y="26" width="126" height="32" rx="16" fill="#f0fdf4" stroke="#16a34a" stroke-width="2" />
    <text x="91" y="47" text-anchor="middle" fill="#15803d" font-size="14" font-weight="700">STEP 02 · 放松</text>
    <text x="165" y="392" text-anchor="middle" fill="#15803d" font-size="18" font-weight="700">✓ 5 分钟起身伸展补水</text>
  </g>
  <g stroke="#1c1917" stroke-width="5" stroke-linecap="round" fill="none">
    <circle cx="1030" cy="340" r="24" fill="#ffffff" />
    <line x1="1030" y1="364" x2="1030" y2="452" />
    <line x1="1030" y1="380" x2="984" y2="338" />
    <line class="stick-arm-r" x1="1030" y1="380" x2="1078" y2="334" />
    <line x1="1030" y1="452" x2="1002" y2="520" />
    <line x1="1030" y1="452" x2="1058" y2="520" />
  </g>
</svg>`,
      },
    ],
  },
  {
    id: 'map-ai-hubs-network',
    title: '地图动画：全球 AI 算力枢纽航线网',
    description:
      '暗黑矢量地图网格 + 发光脉冲城市节点 + 弧形光纤流光航线绘制，适合地理与全球业务演示。',
    prompt:
      '生成一张深黑曜石科技感全球 AI 算力枢纽地图动画：背景为极简经纬网格与低饱和大陆轮廓，旧金山、伦敦、北京、新加坡、东京五大节点带暖橙与青色雷达呼吸脉冲，节点之间通过弧形贝塞尔光束依次描边连通并附带延迟指标卡片。',
    category: 'tech',
    mode: 'svg',
    aspectRatio: '16:9',
    background: 'dark-grid',
    stylePreset: 'editorial-diagram',
    tags: ['地图动画', '全球航线', '节点连线'],
    scenes: [
      {
        id: 'scene-map-1',
        title: '全球算力节点航线连线',
        durationMs: 6000,
        transition: 'fade',
        subtitle: '',
        stylePreset: 'editorial-diagram',
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes routeDraw {
      0% { stroke-dashoffset: 680; opacity: 0.25; }
      100% { stroke-dashoffset: 0; opacity: 1; }
    }
    @keyframes hubPulse {
      0%, 100% { transform: scale(1); opacity: 0.85; }
      50% { transform: scale(1.9); opacity: 0.15; }
    }
    .arc1 { stroke-dasharray: 680; animation: routeDraw 1.5s 0.15s ease-out both; }
    .arc2 { stroke-dasharray: 680; animation: routeDraw 1.5s 0.55s ease-out both; }
    .arc3 { stroke-dasharray: 680; animation: routeDraw 1.5s 0.95s ease-out both; }
    .arc4 { stroke-dasharray: 680; animation: routeDraw 1.5s 1.35s ease-out both; }
    .ring { transform-box: fill-box; transform-origin: center; animation: hubPulse 2.2s ease-in-out infinite; }
  </style>
  <rect width="1280" height="720" fill="#090b10" />
  <g stroke="rgba(148,163,184,0.08)" stroke-width="1">
    <line x1="0" y1="180" x2="1280" y2="180" />
    <line x1="0" y1="360" x2="1280" y2="360" />
    <line x1="0" y1="540" x2="1280" y2="540" />
    <line x1="256" y1="0" x2="256" y2="720" />
    <line x1="512" y1="0" x2="512" y2="720" />
    <line x1="768" y1="0" x2="768" y2="720" />
    <line x1="1024" y1="0" x2="1024" y2="720" />
  </g>
  <g fill="#141925" stroke="rgba(255,255,255,0.07)" stroke-width="1.5">
    <path d="M 120 220 L 290 190 L 350 265 L 305 360 L 210 380 L 145 315 Z" />
    <path d="M 520 185 L 670 175 L 710 250 L 645 305 L 555 290 L 510 235 Z" />
    <path d="M 730 190 L 1050 175 L 1140 275 L 1060 390 L 920 435 L 820 355 L 740 285 Z" />
    <path d="M 940 470 L 1090 465 L 1135 555 L 1030 595 L 945 545 Z" />
  </g>
  <text x="84" y="88" fill="#fb923c" font-size="14" font-family="monospace" font-weight="700">GLOBAL EDGE COMPUTE MAP</text>
  <text x="84" y="132" fill="#f8fafc" font-size="36" font-weight="800">全球 AI 推理算力枢纽低延迟网络</text>
  <g fill="none" stroke-width="3.5" stroke-linecap="round">
    <path class="arc1" d="M 220 292 Q 410 150 590 236" stroke="#f97316" />
    <path class="arc2" d="M 590 236 Q 760 155 925 278" stroke="#22d3ee" />
    <path class="arc3" d="M 925 278 Q 960 365 935 452" stroke="#f97316" />
    <path class="arc4" d="M 925 278 Q 1020 240 1075 300" stroke="#34d399" />
  </g>
  <g>
    <circle class="ring" cx="220" cy="292" r="14" fill="none" stroke="#f97316" stroke-width="2" />
    <circle cx="220" cy="292" r="7" fill="#f97316" />
    <text x="220" y="328" text-anchor="middle" fill="#f8fafc" font-size="15" font-weight="700">旧金山 SFO</text>
    <circle class="ring" cx="590" cy="236" r="14" fill="none" stroke="#22d3ee" stroke-width="2" />
    <circle cx="590" cy="236" r="7" fill="#22d3ee" />
    <text x="590" y="272" text-anchor="middle" fill="#f8fafc" font-size="15" font-weight="700">伦敦 LHR</text>
    <circle class="ring" cx="925" cy="278" r="14" fill="none" stroke="#f97316" stroke-width="2" />
    <circle cx="925" cy="278" r="7" fill="#f97316" />
    <text x="925" y="256" text-anchor="middle" fill="#f8fafc" font-size="15" font-weight="700">北京 PEK</text>
    <circle class="ring" cx="935" cy="452" r="14" fill="none" stroke="#f97316" stroke-width="2" />
    <circle cx="935" cy="452" r="7" fill="#f97316" />
    <text x="935" y="488" text-anchor="middle" fill="#fb923c" font-size="15" font-weight="700">新加坡 SIN</text>
    <circle class="ring" cx="1075" cy="300" r="14" fill="none" stroke="#34d399" stroke-width="2" />
    <circle cx="1075" cy="300" r="7" fill="#34d399" />
    <text x="1075" y="336" text-anchor="middle" fill="#f8fafc" font-size="15" font-weight="700">东京 NRT</text>
  </g>
  <g transform="translate(84, 588)">
    <rect x="0" y="0" width="320" height="72" rx="14" fill="#141821" stroke="rgba(249,115,22,0.45)" />
    <text x="24" y="30" fill="#9aa4b2" font-size="12" font-family="monospace">GLOBAL P95 LATENCY</text>
    <text x="24" y="56" fill="#fb923c" font-size="24" font-weight="800">38 ms · 99.99% SLA</text>
  </g>
</svg>`,
      },
    ],
  },
  {
    id: 'isometric-cloud-3d',
    title: '3D 等轴测动画：云原生多层架构浮升',
    description:
      '2.5D 等轴测立体分层模型：网关层、算力集群层与向量数据库层悬浮呼吸与垂直数据光柱。',
    prompt:
      '绘制一个深黑曜石背景的 2.5D 等轴测 3D 云原生架构动画：三层菱形立体板块（顶部暖橙 Edge 边缘网关、中层青色 GPU 算力集群、底层紫色向量数据库）由下至上错峰悬浮律动，中央垂直脉冲光柱贯穿三层，右侧配各层技术标注卡片。',
    category: 'tech',
    mode: 'svg',
    aspectRatio: '16:9',
    background: 'midnight',
    stylePreset: 'minimal-tech',
    tags: ['3D 动画', '等轴测', '云原生架构'],
    scenes: [
      {
        id: 'scene-iso-1',
        title: '等轴测三层架构悬浮',
        durationMs: 5500,
        transition: 'fade',
        subtitle: '',
        stylePreset: 'minimal-tech',
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes floatTop {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-14px); }
    }
    @keyframes floatMid {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-9px); }
    }
    @keyframes floatBot {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-5px); }
    }
    @keyframes beamUp {
      0% { stroke-dashoffset: 240; }
      100% { stroke-dashoffset: 0; }
    }
    .layer-top { animation: floatTop 3.2s ease-in-out infinite; }
    .layer-mid { animation: floatMid 3.2s 0.35s ease-in-out infinite; }
    .layer-bot { animation: floatBot 3.2s 0.7s ease-in-out infinite; }
    .pillar { stroke-dasharray: 14 10; animation: beamUp 1.4s linear infinite; }
  </style>
  <rect width="1280" height="720" fill="#090b10" />
  <text x="84" y="92" fill="#fb923c" font-size="14" font-family="monospace" font-weight="700">ISOMETRIC 3D ARCHITECTURE</text>
  <text x="84" y="138" fill="#f8fafc" font-size="38" font-weight="800">云原生 AI 三层立体栈</text>
  <ellipse cx="430" cy="610" rx="210" ry="44" fill="rgba(249,115,22,0.12)" />
  <g class="layer-bot">
    <polygon points="430,430 640,515 430,600 220,515" fill="rgba(167,139,250,0.18)" stroke="#a78bfa" stroke-width="2.5" />
    <polygon points="220,515 430,600 430,624 220,539" fill="rgba(167,139,250,0.28)" stroke="#a78bfa" stroke-width="1.5" />
    <polygon points="640,515 430,600 430,624 640,539" fill="rgba(124,58,237,0.34)" stroke="#a78bfa" stroke-width="1.5" />
    <text x="430" y="524" text-anchor="middle" fill="#e9d5ff" font-size="18" font-family="monospace" font-weight="700">VECTOR DB</text>
  </g>
  <line class="pillar" x1="430" y1="500" x2="430" y2="230" stroke="#fb923c" stroke-width="3.5" />
  <g class="layer-mid">
    <polygon points="430,300 640,385 430,470 220,385" fill="rgba(34,211,238,0.16)" stroke="#22d3ee" stroke-width="2.5" />
    <polygon points="220,385 430,470 430,494 220,409" fill="rgba(34,211,238,0.24)" stroke="#22d3ee" stroke-width="1.5" />
    <polygon points="640,385 430,470 430,494 640,409" fill="rgba(6,182,212,0.32)" stroke="#22d3ee" stroke-width="1.5" />
    <text x="430" y="394" text-anchor="middle" fill="#cffafe" font-size="18" font-family="monospace" font-weight="700">GPU CLUSTER</text>
  </g>
  <g class="layer-top">
    <polygon points="430,170 640,255 430,340 220,255" fill="rgba(249,115,22,0.22)" stroke="#f97316" stroke-width="2.5" />
    <polygon points="220,255 430,340 430,364 220,279" fill="rgba(249,115,22,0.32)" stroke="#f97316" stroke-width="1.5" />
    <polygon points="640,255 430,340 430,364 640,279" fill="rgba(234,88,12,0.4)" stroke="#f97316" stroke-width="1.5" />
    <text x="430" y="264" text-anchor="middle" fill="#ffedd5" font-size="18" font-family="monospace" font-weight="700">EDGE GATEWAY</text>
  </g>
  <g transform="translate(740, 200)">
    <rect x="0" y="0" width="446" height="114" rx="18" fill="#141821" stroke="rgba(249,115,22,0.45)" stroke-width="1.5" />
    <text x="28" y="42" fill="#fb923c" font-size="14" font-family="monospace" font-weight="700">01 · EDGE GATEWAY</text>
    <text x="28" y="82" fill="#f8fafc" font-size="22" font-weight="700">全球流式路由 · 鉴权与限流</text>
    <rect x="0" y="144" width="446" height="114" rx="18" fill="#141821" stroke="rgba(34,211,238,0.45)" stroke-width="1.5" />
    <text x="28" y="186" fill="#67e8f9" font-size="14" font-family="monospace" font-weight="700">02 · GPU CLUSTER</text>
    <text x="28" y="226" fill="#f8fafc" font-size="22" font-weight="700">弹性推理池 · KV Cache 加速</text>
    <rect x="0" y="288" width="446" height="114" rx="18" fill="#141821" stroke="rgba(167,139,250,0.45)" stroke-width="1.5" />
    <text x="28" y="330" fill="#c4b5fd" font-size="14" font-family="monospace" font-weight="700">03 · VECTOR DB</text>
    <text x="28" y="370" fill="#f8fafc" font-size="22" font-weight="700">毫秒级混合检索 · 长期记忆库</text>
  </g>
</svg>`,
      },
    ],
  },
  {
    id: 'micro-ui-interactions',
    title: '交互动画：现代 UI 微交互组件合集',
    description: '三合一前端微交互展示：丝滑暖橙开关切换、点赞粒子绽放与任务进度完成打勾。',
    prompt:
      '设计一个暗黑极简 UI 微交互合集 SVG 动画，包含三张并排精致卡片：左卡为暖橙色开关滑块往复切换；中卡为点赞心形弹跳并向四周绽放粒子光点；右卡为上传进度条流畅填满并触发绿色圆形勾选描边。',
    category: 'loader',
    mode: 'svg',
    aspectRatio: '16:9',
    background: 'dark-grid',
    stylePreset: 'cursor-demo',
    tags: ['交互动画', 'UI 微交互', '前端组件'],
    scenes: [
      {
        id: 'scene-micro-1',
        title: 'UI 微交互三联展示',
        durationMs: 5000,
        transition: 'fade',
        subtitle: '',
        stylePreset: 'cursor-demo',
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes thumbSlide {
      0%, 20% { transform: translateX(0px); }
      50%, 75% { transform: translateX(64px); }
      100% { transform: translateX(0px); }
    }
    @keyframes heartPop {
      0%, 100% { transform: scale(1); }
      35% { transform: scale(1.26); }
      55% { transform: scale(0.94); }
    }
    @keyframes sparkBurst {
      0%, 25% { opacity: 0; transform: scale(0.4); }
      45% { opacity: 1; transform: scale(1.25); }
      80%, 100% { opacity: 0; transform: scale(1.65); }
    }
    @keyframes progFill {
      0% { transform: scaleX(0.08); }
      70%, 100% { transform: scaleX(1); }
    }
    @keyframes checkDraw {
      0%, 62% { stroke-dashoffset: 80; opacity: 0.2; }
      90%, 100% { stroke-dashoffset: 0; opacity: 1; }
    }
    .thumb { animation: thumbSlide 2.8s cubic-bezier(0.22, 1, 0.36, 1) infinite; }
    .heart { transform-box: fill-box; transform-origin: center; animation: heartPop 2.4s ease-in-out infinite; }
    .sparks { transform-box: fill-box; transform-origin: center; animation: sparkBurst 2.4s ease-out infinite; }
    .prog-bar { transform-box: fill-box; transform-origin: left center; animation: progFill 3.2s cubic-bezier(0.22, 1, 0.36, 1) infinite; }
    .check-path { stroke-dasharray: 80; animation: checkDraw 3.2s ease-out infinite; }
  </style>
  <rect width="1280" height="720" fill="#090b10" />
  <text x="640" y="102" text-anchor="middle" fill="#fb923c" font-size="14" font-family="monospace" font-weight="700">MICRO-INTERACTION SHOWCASE</text>
  <text x="640" y="148" text-anchor="middle" fill="#f8fafc" font-size="38" font-weight="800">现代产品 UI 微交互动效套件</text>
  <g transform="translate(88, 214)">
    <rect x="0" y="0" width="336" height="390" rx="22" fill="#141821" stroke="rgba(255,255,255,0.09)" stroke-width="1.5" />
    <text x="168" y="54" text-anchor="middle" fill="#9aa4b2" font-size="14" font-family="monospace">01 · SMART TOGGLE</text>
    <rect x="98" y="158" width="140" height="76" rx="38" fill="#f97316" />
    <circle class="thumb" cx="136" cy="196" r="28" fill="#ffffff" />
    <text x="168" y="328" text-anchor="middle" fill="#f8fafc" font-size="22" font-weight="700">阻尼开关切换</text>
  </g>
  <g transform="translate(472, 214)">
    <rect x="0" y="0" width="336" height="390" rx="22" fill="#141821" stroke="rgba(249,115,22,0.35)" stroke-width="1.5" />
    <text x="168" y="54" text-anchor="middle" fill="#9aa4b2" font-size="14" font-family="monospace">02 · LIKE BURST</text>
    <g class="sparks">
      <circle cx="168" cy="118" r="6" fill="#fb923c" />
      <circle cx="242" cy="166" r="6" fill="#f43f5e" />
      <circle cx="222" cy="248" r="5" fill="#fde047" />
      <circle cx="114" cy="248" r="5" fill="#38bdf8" />
      <circle cx="94" cy="166" r="6" fill="#a855f7" />
    </g>
    <path class="heart" d="M 168 238 C 168 238 112 198 112 162 C 112 140 128 126 146 126 C 158 126 164 134 168 142 C 172 134 178 126 190 126 C 208 126 224 140 224 162 C 224 198 168 238 168 238 Z" fill="#f43f5e" />
    <text x="168" y="328" text-anchor="middle" fill="#f8fafc" font-size="22" font-weight="700">点赞粒子绽放</text>
  </g>
  <g transform="translate(856, 214)">
    <rect x="0" y="0" width="336" height="390" rx="22" fill="#141821" stroke="rgba(255,255,255,0.09)" stroke-width="1.5" />
    <text x="168" y="54" text-anchor="middle" fill="#9aa4b2" font-size="14" font-family="monospace">03 · SYNC COMPLETE</text>
    <circle cx="168" cy="156" r="42" fill="rgba(52,211,153,0.16)" stroke="#34d399" stroke-width="3" />
    <path class="check-path" d="M 148 156 L 162 170 L 190 140" fill="none" stroke="#34d399" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" />
    <rect x="48" y="238" width="240" height="16" rx="8" fill="#1b202c" />
    <rect class="prog-bar" x="48" y="238" width="240" height="16" rx="8" fill="#34d399" />
    <text x="168" y="328" text-anchor="middle" fill="#f8fafc" font-size="22" font-weight="700">进度完成反馈</text>
  </g>
</svg>`,
      },
    ],
  },
];
