import type { IShowcaseTemplate, TemplateCategoryType } from '@/types/animation';

export interface ITemplateCategoryMeta {
  id: 'all' | TemplateCategoryType;
  label: string;
}

export const TEMPLATE_CATEGORIES: ITemplateCategoryMeta[] = [
  { id: 'all', label: '全部' },
  { id: 'tech', label: '科技与架构' },
  { id: 'edu', label: '知识与科普' },
  { id: 'data', label: '数据可视化' },
  { id: 'product', label: '产品与宣传' },
  { id: 'brand', label: '品牌与文字' },
  { id: 'loader', label: '加载与微交互' },
];

export const EXTRA_SHOWCASE_TEMPLATES: IShowcaseTemplate[] = [
  {
    id: 'agent-workflow-loop',
    title: 'AI Agent 自主决策循环架构',
    description: '3 幕科技博主风架构拆解：意图感知、ReAct 工具调用网络与自检交付闭环。',
    category: 'tech',
    mode: 'video',
    aspectRatio: '16:9',
    background: 'dark-grid',
    stylePreset: 'editorial-diagram',
    tags: ['多场景解说', '科技博主', 'AI Agent'],
    prompt:
      '用 3 幕科技博主黑曜石风格动画讲解 AI Agent 自主决策循环：第 1 幕展示用户目标输入、长期记忆召回与任务 DAG 拆解；第 2 幕展示中心推理引擎通过动态虚线并行调用联网检索、代码沙箱、本地文件与 MCP 工具；第 3 幕展示自检核验进度条与任务闭环完成卡片。',
    scenes: [
      {
        id: 'scene-agent-1',
        title: '01 · 感知与上下文记忆召回',
        durationMs: 4500,
        transition: 'fade',
        subtitle:
          'Agent 接收自然语言目标后，先召回长期记忆与工作区上下文，再将目标拆解为可执行子任务。',
        stylePreset: 'editorial-diagram',
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes fadeUp {
      0% { opacity: 0; transform: translateY(20px); }
      100% { opacity: 1; transform: translateY(0); }
    }
    @keyframes flowPulse {
      0% { stroke-dashoffset: 280; }
      100% { stroke-dashoffset: 0; }
    }
    @keyframes glowBeat {
      0%, 100% { opacity: 0.6; transform: scale(1); }
      50% { opacity: 1; transform: scale(1.12); }
    }
    .hdr { animation: fadeUp 0.65s ease-out both; }
    .c1 { animation: fadeUp 0.65s 0.25s ease-out both; }
    .c2 { animation: fadeUp 0.65s 0.65s ease-out both; }
    .c3 { animation: fadeUp 0.65s 1.05s ease-out both; }
    .wire { stroke-dasharray: 280; animation: flowPulse 1.1s 0.55s ease-out both; }
    .dot { transform-box: fill-box; transform-origin: center; animation: glowBeat 1.8s ease-in-out infinite; }
  </style>
  <defs>
    <radialGradient id="agGlow1" cx="50%" cy="22%" r="55%">
      <stop offset="0%" stop-color="rgba(249,115,22,0.18)" />
      <stop offset="100%" stop-color="rgba(9,11,16,0)" />
    </radialGradient>
  </defs>
  <rect width="1280" height="720" fill="#090b10" />
  <rect width="1280" height="720" fill="url(#agGlow1)" />
  <g class="hdr">
    <rect x="84" y="64" width="212" height="32" rx="16" fill="rgba(249,115,22,0.14)" stroke="#f97316" stroke-width="1.5" />
    <text x="190" y="85" text-anchor="middle" fill="#fb923c" font-size="14" font-family="monospace" font-weight="700">STAGE 01 · PERCEIVE</text>
    <text x="84" y="144" fill="#f8fafc" font-size="40" font-family="sans-serif" font-weight="800">意图感知与任务拆解</text>
  </g>
  <g fill="none" stroke="#f97316" stroke-width="3.5" stroke-linecap="round">
    <path class="wire" d="M 380 390 L 490 390" />
    <path class="wire" d="M 790 390 L 900 390" />
  </g>
  <g class="c1">
    <rect x="84" y="250" width="296" height="280" rx="20" fill="#141821" stroke="rgba(255,255,255,0.12)" stroke-width="1.5" />
    <circle class="dot" cx="122" cy="292" r="7" fill="#f97316" />
    <text x="144" y="298" fill="#9aa4b2" font-size="14" font-family="monospace">USER GOAL</text>
    <text x="116" y="362" fill="#f8fafc" font-size="24" font-weight="700">“自动分析周报数据</text>
    <text x="116" y="398" fill="#f8fafc" font-size="24" font-weight="700">并生成可视化图表”</text>
    <rect x="116" y="446" width="232" height="48" rx="12" fill="rgba(249,115,22,0.12)" />
    <text x="232" y="476" text-anchor="middle" fill="#fdba74" font-size="15" font-family="monospace">tokens: 1,420 · intent: ok</text>
  </g>
  <g class="c2">
    <rect x="490" y="250" width="300" height="280" rx="20" fill="#141821" stroke="#f97316" stroke-width="2" />
    <text x="524" y="298" fill="#fb923c" font-size="14" font-family="monospace">MEMORY + PLANNER</text>
    <rect x="524" y="328" width="232" height="44" rx="10" fill="#1b202c" />
    <text x="544" y="356" fill="#e2e8f0" font-size="16">1. 读取历史偏好与指标</text>
    <rect x="524" y="388" width="232" height="44" rx="10" fill="#1b202c" />
    <text x="544" y="416" fill="#e2e8f0" font-size="16">2. 规划 3 个原子工具调用</text>
    <rect x="524" y="448" width="232" height="44" rx="10" fill="#1b202c" />
    <text x="544" y="476" fill="#e2e8f0" font-size="16">3. 设定验收与回滚边界</text>
  </g>
  <g class="c3">
    <rect x="900" y="250" width="296" height="280" rx="20" fill="#141821" stroke="#22d3ee" stroke-width="2" />
    <text x="934" y="298" fill="#67e8f9" font-size="14" font-family="monospace">TASK DAG READY</text>
    <circle cx="964" cy="364" r="14" fill="rgba(34,211,238,0.22)" stroke="#22d3ee" stroke-width="2" />
    <text x="994" y="370" fill="#f8fafc" font-size="18" font-weight="600">SQL 数据查询</text>
    <circle cx="964" cy="424" r="14" fill="rgba(249,115,22,0.22)" stroke="#f97316" stroke-width="2" />
    <text x="994" y="430" fill="#f8fafc" font-size="18" font-weight="600">Python 指标聚合</text>
    <circle cx="964" cy="484" r="14" fill="rgba(52,211,153,0.22)" stroke="#34d399" stroke-width="2" />
    <text x="994" y="490" fill="#f8fafc" font-size="18" font-weight="600">SVG 图表渲染</text>
  </g>
</svg>`,
      },
      {
        id: 'scene-agent-2',
        title: '02 · ReAct 工具网络协同',
        durationMs: 4500,
        transition: 'slide-left',
        subtitle: '核心推理引擎根据实时观测结果动态调度代码沙箱、检索与外部 API，形成闭环反馈。',
        stylePreset: 'editorial-diagram',
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes spinSlow {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
    @keyframes dashRun {
      0% { stroke-dashoffset: 120; }
      100% { stroke-dashoffset: 0; }
    }
    @keyframes popCard {
      0% { opacity: 0; transform: scale(0.9); }
      100% { opacity: 1; transform: scale(1); }
    }
    .core-ring { transform-box: fill-box; transform-origin: center; animation: spinSlow 10s linear infinite; }
    .bus { stroke-dasharray: 12 8; animation: dashRun 1.4s linear infinite; }
    .t1 { transform-box: fill-box; transform-origin: center; animation: popCard 0.55s 0.2s both; }
    .t2 { transform-box: fill-box; transform-origin: center; animation: popCard 0.55s 0.45s both; }
    .t3 { transform-box: fill-box; transform-origin: center; animation: popCard 0.55s 0.7s both; }
    .t4 { transform-box: fill-box; transform-origin: center; animation: popCard 0.55s 0.95s both; }
  </style>
  <rect width="1280" height="720" fill="#090b10" />
  <rect x="84" y="56" width="224" height="32" rx="16" fill="rgba(34,211,238,0.14)" stroke="#22d3ee" stroke-width="1.5" />
  <text x="196" y="77" text-anchor="middle" fill="#67e8f9" font-size="14" font-family="monospace" font-weight="700">STAGE 02 · TOOL CALL</text>
  <text x="84" y="134" fill="#f8fafc" font-size="38" font-family="sans-serif" font-weight="800">ReAct 推理与多工具协同</text>
  <g fill="none" stroke-width="3">
    <path class="bus" d="M 380 270 L 555 365" stroke="#f97316" />
    <path class="bus" d="M 900 270 L 725 365" stroke="#22d3ee" />
    <path class="bus" d="M 380 540 L 555 445" stroke="#a78bfa" />
    <path class="bus" d="M 900 540 L 725 445" stroke="#34d399" />
  </g>
  <g>
    <circle class="core-ring" cx="640" cy="405" r="108" fill="none" stroke="#f97316" stroke-width="2.5" stroke-dasharray="22 12" />
    <circle cx="640" cy="405" r="84" fill="#141821" stroke="#f97316" stroke-width="3" />
    <text x="640" y="398" text-anchor="middle" fill="#fb923c" font-size="15" font-family="monospace">AGENT CORE</text>
    <text x="640" y="428" text-anchor="middle" fill="#f8fafc" font-size="24" font-weight="800">推理中枢</text>
  </g>
  <g class="t1">
    <rect x="130" y="210" width="250" height="110" rx="18" fill="#141821" stroke="#f97316" stroke-width="2" />
    <text x="160" y="254" fill="#fb923c" font-size="14" font-family="monospace">TOOL 01 · SEARCH</text>
    <text x="160" y="292" fill="#f8fafc" font-size="22" font-weight="700">实时联网检索</text>
  </g>
  <g class="t2">
    <rect x="900" y="210" width="250" height="110" rx="18" fill="#141821" stroke="#22d3ee" stroke-width="2" />
    <text x="930" y="254" fill="#67e8f9" font-size="14" font-family="monospace">TOOL 02 · SANDBOX</text>
    <text x="930" y="292" fill="#f8fafc" font-size="22" font-weight="700">代码执行沙箱</text>
  </g>
  <g class="t3">
    <rect x="130" y="485" width="250" height="110" rx="18" fill="#141821" stroke="#a78bfa" stroke-width="2" />
    <text x="160" y="529" fill="#c4b5fd" font-size="14" font-family="monospace">TOOL 03 · FILES</text>
    <text x="160" y="567" fill="#f8fafc" font-size="22" font-weight="700">本地文件读写</text>
  </g>
  <g class="t4">
    <rect x="900" y="485" width="250" height="110" rx="18" fill="#141821" stroke="#34d399" stroke-width="2" />
    <text x="930" y="529" fill="#6ee7b7" font-size="14" font-family="monospace">TOOL 04 · MCP API</text>
    <text x="930" y="567" fill="#f8fafc" font-size="22" font-weight="700">外部服务连接</text>
  </g>
</svg>`,
      },
      {
        id: 'scene-agent-3',
        title: '03 · 自我反思与可靠交付',
        durationMs: 4500,
        transition: 'zoom',
        subtitle: '在最终输出前，Agent 会自动核验数据一致性与格式规范，确保交付结果开箱即用。',
        stylePreset: 'editorial-diagram',
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes barFill {
      0% { transform: scaleX(0); }
      100% { transform: scaleX(1); }
    }
    @keyframes checkPop {
      0% { opacity: 0; transform: scale(0.7); }
      100% { opacity: 1; transform: scale(1); }
    }
    .b1 { transform-box: fill-box; transform-origin: left center; animation: barFill 0.8s 0.3s ease-out both; }
    .b2 { transform-box: fill-box; transform-origin: left center; animation: barFill 0.8s 0.6s ease-out both; }
    .b3 { transform-box: fill-box; transform-origin: left center; animation: barFill 0.8s 0.9s ease-out both; }
    .done-card { transform-box: fill-box; transform-origin: center; animation: checkPop 0.65s 1.2s cubic-bezier(0.22, 1, 0.36, 1) both; }
  </style>
  <rect width="1280" height="720" fill="#090b10" />
  <rect x="84" y="64" width="218" height="32" rx="16" fill="rgba(52,211,153,0.14)" stroke="#34d399" stroke-width="1.5" />
  <text x="193" y="85" text-anchor="middle" fill="#6ee7b7" font-size="14" font-family="monospace" font-weight="700">STAGE 03 · VERIFY</text>
  <text x="84" y="144" fill="#f8fafc" font-size="40" font-family="sans-serif" font-weight="800">自动校验与成品交付</text>
  <g transform="translate(84, 214)">
    <rect x="0" y="0" width="590" height="360" rx="20" fill="#141821" stroke="rgba(255,255,255,0.1)" stroke-width="1.5" />
    <text x="36" y="48" fill="#9aa4b2" font-size="15" font-family="monospace">SELF-REFLECTION CHECKLIST</text>
    <text x="36" y="106" fill="#f8fafc" font-size="20">数据引用核验 · 100%</text>
    <rect x="36" y="124" width="518" height="20" rx="10" fill="#1b202c" />
    <rect class="b1" x="36" y="124" width="518" height="20" rx="10" fill="#34d399" />
    <text x="36" y="198" fill="#f8fafc" font-size="20">结构与排版校验 · 98%</text>
    <rect x="36" y="216" width="518" height="20" rx="10" fill="#1b202c" />
    <rect class="b2" x="36" y="216" width="496" height="20" rx="10" fill="#f97316" />
    <text x="36" y="290" fill="#f8fafc" font-size="20">渲染与导出兼容性 · 100%</text>
    <rect x="36" y="308" width="518" height="20" rx="10" fill="#1b202c" />
    <rect class="b3" x="36" y="308" width="518" height="20" rx="10" fill="#22d3ee" />
  </g>
  <g class="done-card" transform="translate(724, 214)">
    <rect x="0" y="0" width="472" height="360" rx="20" fill="rgba(249,115,22,0.1)" stroke="#f97316" stroke-width="2" />
    <circle cx="236" cy="128" r="52" fill="#f97316" />
    <path d="M 212 128 L 229 146 L 264 110" fill="none" stroke="#ffffff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" />
    <text x="236" y="232" text-anchor="middle" fill="#f8fafc" font-size="30" font-weight="800">任务闭环完成</text>
    <text x="236" y="276" text-anchor="middle" fill="#fdba74" font-size="18">耗时 4.2s · 3 次工具调用零报错</text>
  </g>
</svg>`,
      },
    ],
  },
  {
    id: 'tcp-handshake-marker',
    title: '马克笔简图：TCP 三次握手',
    description: '暖米纸底 + 手绘粗墨线 + 橙蓝荧光标注，生动还原白板手绘网络协议讲解。',
    category: 'edu',
    mode: 'svg',
    aspectRatio: '16:9',
    background: 'light-paper',
    stylePreset: 'marker-sketch',
    tags: ['马克笔简图', '手绘科普', '网络协议'],
    prompt:
      '用暖米纸底马克笔简图风格绘制 TCP 三次握手时序动画：左右分别是 Client 客户端与 Server 服务端虚线时间轴，依次用手绘弧线箭头与橙/蓝/绿荧光标注卡片演示 1. SYN (seq=x)、2. SYN+ACK (ack=x+1)、3. ACK (ack=y+1)，最后弹出 ESTABLISHED 双向通道就绪标签。',
    scenes: [
      {
        id: 'scene-tcp-1',
        title: 'TCP 三次握手白板手绘',
        durationMs: 6000,
        transition: 'fade',
        subtitle: '',
        stylePreset: 'marker-sketch',
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes sketchDraw {
      0% { stroke-dashoffset: 680; opacity: 0.2; }
      100% { stroke-dashoffset: 0; opacity: 1; }
    }
    @keyframes notePop {
      0% { opacity: 0; transform: scale(0.88) translateY(8px); }
      100% { opacity: 1; transform: scale(1) translateY(0); }
    }
    .axis { stroke-dasharray: 520; animation: sketchDraw 0.8s ease-out both; }
    .a1 { stroke-dasharray: 680; animation: sketchDraw 1.0s 0.55s ease-out both; }
    .a2 { stroke-dasharray: 680; animation: sketchDraw 1.0s 1.65s ease-out both; }
    .a3 { stroke-dasharray: 680; animation: sketchDraw 1.0s 2.75s ease-out both; }
    .l1 { animation: notePop 0.5s 0.9s both; }
    .l2 { animation: notePop 0.5s 2.0s both; }
    .l3 { animation: notePop 0.5s 3.1s both; }
    .ok-tag { animation: notePop 0.6s 3.7s both; }
  </style>
  <rect width="1280" height="720" fill="#faf6ee" />
  <g stroke="rgba(28,25,23,0.06)" stroke-width="1">
    <line x1="0" y1="120" x2="1280" y2="120" />
    <line x1="0" y1="240" x2="1280" y2="240" />
    <line x1="0" y1="360" x2="1280" y2="360" />
    <line x1="0" y1="480" x2="1280" y2="480" />
    <line x1="0" y1="600" x2="1280" y2="600" />
  </g>
  <rect x="82" y="54" width="236" height="16" rx="8" fill="rgba(249,115,22,0.28)" />
  <text x="84" y="96" fill="#1c1917" font-size="40" font-family="sans-serif" font-weight="800">TCP 三次握手 · 马克笔简图</text>
  <text x="84" y="132" fill="#57534e" font-size="18" font-family="monospace">RELIABLE CONNECTION ESTABLISHMENT</text>
  <g>
    <rect x="200" y="168" width="210" height="62" rx="14" fill="#ffffff" stroke="#1c1917" stroke-width="3.5" />
    <text x="305" y="207" text-anchor="middle" fill="#1c1917" font-size="24" font-weight="800">Client 客户端</text>
    <line class="axis" x1="305" y1="230" x2="305" y2="640" stroke="#1c1917" stroke-width="4" stroke-dasharray="12 8" stroke-linecap="round" />
  </g>
  <g>
    <rect x="870" y="168" width="210" height="62" rx="14" fill="#ffffff" stroke="#1c1917" stroke-width="3.5" />
    <text x="975" y="207" text-anchor="middle" fill="#1c1917" font-size="24" font-weight="800">Server 服务端</text>
    <line class="axis" x1="975" y1="230" x2="975" y2="640" stroke="#1c1917" stroke-width="4" stroke-dasharray="12 8" stroke-linecap="round" />
  </g>
  <path class="a1" d="M 315 278 Q 640 302 958 342" fill="none" stroke="#f97316" stroke-width="6" stroke-linecap="round" />
  <path class="l1" d="M 936 326 L 962 342 L 933 354" fill="none" stroke="#f97316" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" />
  <g class="l1">
    <rect x="520" y="256" width="248" height="44" rx="12" fill="#fff7ed" stroke="#f97316" stroke-width="2.5" />
    <text x="644" y="285" text-anchor="middle" fill="#c2410c" font-size="19" font-family="monospace" font-weight="700">1. SYN (seq=x)</text>
  </g>
  <path class="a2" d="M 962 406 Q 640 434 319 470" fill="none" stroke="#0284c7" stroke-width="6" stroke-linecap="round" />
  <path class="l2" d="M 343 454 L 315 470 L 346 482" fill="none" stroke="#0284c7" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" />
  <g class="l2">
    <rect x="485" y="384" width="318" height="44" rx="12" fill="#f0f9ff" stroke="#0284c7" stroke-width="2.5" />
    <text x="644" y="413" text-anchor="middle" fill="#0369a1" font-size="19" font-family="monospace" font-weight="700">2. SYN+ACK (ack=x+1)</text>
  </g>
  <path class="a3" d="M 315 536 Q 640 562 958 596" fill="none" stroke="#16a34a" stroke-width="6" stroke-linecap="round" />
  <path class="l3" d="M 936 580 L 962 596 L 933 608" fill="none" stroke="#16a34a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" />
  <g class="l3">
    <rect x="512" y="514" width="264" height="44" rx="12" fill="#f0fdf4" stroke="#16a34a" stroke-width="2.5" />
    <text x="644" y="543" text-anchor="middle" fill="#15803d" font-size="19" font-family="monospace" font-weight="700">3. ACK (ack=y+1)</text>
  </g>
  <g class="ok-tag">
    <rect x="460" y="618" width="360" height="52" rx="26" fill="#1c1917" />
    <text x="640" y="651" text-anchor="middle" fill="#fde047" font-size="21" font-weight="700">✓ ESTABLISHED 双向通道就绪</text>
  </g>
</svg>`,
      },
    ],
  },
  {
    id: 'keynote-kinetic-launch',
    title: 'Keynote 大字快闪：产品发布开场',
    description: '3 幕极简黑曜石大字快闪：高张力排版缩放、暖橙强调条与核心卖点节奏定格。',
    category: 'product',
    mode: 'video',
    aspectRatio: '16:9',
    background: 'midnight',
    stylePreset: 'keynote-kinetic',
    tags: ['Keynote 动画', '大字快闪', '产品宣传'],
    prompt:
      '制作 3 幕极简黑曜石 Keynote 大字快闪产品发布开场动画：第 1 幕以“一句话 / 生成矢量动画”巨型大字缩放冲击配暖橙底部扫光条；第 2 幕高亮 60 FPS 核心指标与 SVG/WebM/GIF 三大导出胶囊；第 3 幕品牌标题 MotionSVG Studio 配脉冲 CTA 按钮定格。',
    scenes: [
      {
        id: 'scene-kn-1',
        title: '01 · 一句话点燃灵感',
        durationMs: 3600,
        transition: 'zoom',
        subtitle: '告别繁琐关键帧，只需一句话，让创意在画布上即刻跃动。',
        stylePreset: 'keynote-kinetic',
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes slamIn {
      0% { opacity: 0.15; transform: scale(1.16) translateY(18px); }
      100% { opacity: 1; transform: scale(1) translateY(0); }
    }
    @keyframes barSwipe {
      0% { transform: scaleX(0); }
      100% { transform: scaleX(1); }
    }
    .w1 { transform-box: fill-box; transform-origin: center; animation: slamIn 0.55s 0s cubic-bezier(0.22, 1, 0.36, 1) both; }
    .w2 { transform-box: fill-box; transform-origin: center; animation: slamIn 0.65s 0.45s cubic-bezier(0.22, 1, 0.36, 1) both; }
    .accent-bar { transform-box: fill-box; transform-origin: left center; animation: barSwipe 0.7s 0.85s cubic-bezier(0.22, 1, 0.36, 1) both; }
  </style>
  <defs>
    <radialGradient id="knGlow1" cx="50%" cy="50%" r="48%">
      <stop offset="0%" stop-color="rgba(249,115,22,0.22)" />
      <stop offset="100%" stop-color="rgba(9,10,15,0)" />
    </radialGradient>
  </defs>
  <rect width="1280" height="720" fill="#090a0f" />
  <rect width="1280" height="720" fill="url(#knGlow1)" />
  <text class="w1" x="640" y="305" text-anchor="middle" fill="#f8fafc" font-size="88" font-family="sans-serif" font-weight="900">一句话</text>
  <text class="w2" x="640" y="425" text-anchor="middle" fill="#f97316" font-size="88" font-family="sans-serif" font-weight="900">生成矢量动画</text>
  <rect class="accent-bar" x="370" y="468" width="540" height="8" rx="4" fill="#f97316" />
</svg>`,
      },
      {
        id: 'scene-kn-2',
        title: '02 · 无限清晰度与多端导出',
        durationMs: 3800,
        transition: 'slide-left',
        subtitle: '纯矢量路径渲染，放大十倍依然锐利，并支持实时视频与源码导出。',
        stylePreset: 'keynote-kinetic',
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes numPop {
      0% { opacity: 0; transform: scale(0.75); }
      100% { opacity: 1; transform: scale(1); }
    }
    @keyframes pillUp {
      0% { opacity: 0; transform: translateY(24px); }
      100% { opacity: 1; transform: translateY(0); }
    }
    .hero-num { transform-box: fill-box; transform-origin: center; animation: numPop 0.65s 0.15s cubic-bezier(0.22, 1, 0.36, 1) both; }
    .p1 { animation: pillUp 0.5s 0.6s both; }
    .p2 { animation: pillUp 0.5s 0.8s both; }
    .p3 { animation: pillUp 0.5s 1.0s both; }
  </style>
  <rect width="1280" height="720" fill="#090a0f" />
  <g class="hero-num">
    <text x="640" y="290" text-anchor="middle" fill="#f97316" font-size="136" font-family="sans-serif" font-weight="900">60 FPS</text>
    <text x="640" y="362" text-anchor="middle" fill="#cbd5e1" font-size="30" font-weight="600">纯矢量关键帧 · 丝滑零锯齿</text>
  </g>
  <g class="p1">
    <rect x="210" y="450" width="250" height="76" rx="38" fill="#161a24" stroke="rgba(255,255,255,0.14)" stroke-width="1.5" />
    <text x="335" y="497" text-anchor="middle" fill="#f8fafc" font-size="22" font-weight="700">SVG / HTML</text>
  </g>
  <g class="p2">
    <rect x="515" y="450" width="250" height="76" rx="38" fill="#161a24" stroke="#f97316" stroke-width="2" />
    <text x="640" y="497" text-anchor="middle" fill="#fb923c" font-size="22" font-weight="700">WebM 1080p</text>
  </g>
  <g class="p3">
    <rect x="820" y="450" width="250" height="76" rx="38" fill="#161a24" stroke="rgba(255,255,255,0.14)" stroke-width="1.5" />
    <text x="945" y="497" text-anchor="middle" fill="#f8fafc" font-size="22" font-weight="700">GIF 轻量动图</text>
  </g>
</svg>`,
      },
      {
        id: 'scene-kn-3',
        title: '03 · 立即开启创作',
        durationMs: 3600,
        transition: 'fade',
        subtitle: '现在就打开 MotionSVG Studio，把你的想法变成会动的视觉故事。',
        stylePreset: 'keynote-kinetic',
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes fadeIn {
      0% { opacity: 0; transform: translateY(18px); }
      100% { opacity: 1; transform: translateY(0); }
    }
    @keyframes ctaPulse {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.05); }
    }
    .title { animation: fadeIn 0.7s 0.15s ease-out both; }
    .cta { transform-box: fill-box; transform-origin: center; animation: ctaPulse 2.2s 0.8s ease-in-out infinite; }
  </style>
  <rect width="1280" height="720" fill="#090a0f" />
  <g class="title">
    <text x="640" y="290" text-anchor="middle" fill="#f8fafc" font-size="68" font-weight="900">MotionSVG Studio</text>
    <text x="640" y="356" text-anchor="middle" fill="#94a3b8" font-size="24">让每一篇技术文章与产品发布都自带高光动效</text>
  </g>
  <g class="cta">
    <rect x="470" y="430" width="340" height="82" rx="41" fill="#f97316" />
    <text x="640" y="481" text-anchor="middle" fill="#ffffff" font-size="26" font-weight="800">立即开始创作 →</text>
  </g>
</svg>`,
      },
    ],
  },
  {
    id: 'fourier-wave-science',
    title: '理工科科普：傅里叶级数合成方波',
    description: '深色理工科坐标网格 + 旋转谐波矢量圆 + 正弦叠加波形绘制，适合数学物理科普。',
    category: 'edu',
    mode: 'svg',
    aspectRatio: '16:9',
    background: 'dark-grid',
    stylePreset: 'chalkboard-lesson',
    tags: ['理工科科普', '数学波形', '矢量圆'],
    prompt:
      '用深色理工科坐标网格风格绘制傅里叶级数合成方波可视化动画：左侧展示基波大圆与三倍频谐波小圆嵌套旋转矢量，右侧同步绘制蓝色虚线基波 sin(ωt) 与暖橙色 N=5 谐波叠加方波曲线，并附带傅里叶级数公式与底部图例。',
    scenes: [
      {
        id: 'scene-fourier-1',
        title: '傅里叶谐波叠加可视化',
        durationMs: 6000,
        transition: 'fade',
        subtitle: '',
        stylePreset: 'chalkboard-lesson',
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes spin1 {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
    @keyframes spin3 {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(1080deg); }
    }
    @keyframes waveDraw {
      0% { stroke-dashoffset: 1100; }
      100% { stroke-dashoffset: 0; }
    }
    .vec-base { transform-box: view-box; transform-origin: 290px 380px; animation: spin1 5s linear infinite; }
    .vec-harm { transform-box: view-box; transform-origin: 410px 380px; animation: spin3 5s linear infinite; }
    .wave-1 { stroke-dasharray: 1100; animation: waveDraw 2.2s 0.2s ease-out both; }
    .wave-sum { stroke-dasharray: 1100; animation: waveDraw 2.6s 0.6s ease-out both; }
  </style>
  <rect width="1280" height="720" fill="#0b101b" />
  <g stroke="rgba(148,163,184,0.1)" stroke-width="1">
    <line x1="80" y1="220" x2="1200" y2="220" />
    <line x1="80" y1="380" x2="1200" y2="380" stroke="rgba(148,163,184,0.32)" stroke-width="1.5" />
    <line x1="80" y1="540" x2="1200" y2="540" />
    <line x1="560" y1="180" x2="560" y2="580" stroke="rgba(148,163,184,0.32)" stroke-width="1.5" />
  </g>
  <text x="84" y="96" fill="#f8fafc" font-size="36" font-weight="800">傅里叶级数：正弦波叠加逼近方波</text>
  <text x="84" y="138" fill="#fb923c" font-size="20" font-family="monospace">f(t) = (4/π) · [ sin(ωt) + (1/3)sin(3ωt) + (1/5)sin(5ωt) + ... ]</text>
  <circle cx="290" cy="380" r="120" fill="none" stroke="rgba(56,189,248,0.45)" stroke-width="2.5" />
  <g class="vec-base">
    <line x1="290" y1="380" x2="410" y2="380" stroke="#38bdf8" stroke-width="4" stroke-linecap="round" />
    <circle cx="410" cy="380" r="42" fill="none" stroke="rgba(249,115,22,0.55)" stroke-width="2" />
    <g class="vec-harm">
      <line x1="410" y1="380" x2="452" y2="380" stroke="#f97316" stroke-width="3.5" stroke-linecap="round" />
      <circle cx="452" cy="380" r="7" fill="#fde047" />
    </g>
  </g>
  <path class="wave-1" d="M 560 380 C 615 240, 675 240, 730 380 C 785 520, 845 520, 900 380 C 955 240, 1015 240, 1070 380 C 1105 468, 1140 500, 1180 490" fill="none" stroke="rgba(56,189,248,0.45)" stroke-width="3" stroke-dasharray="8 6" />
  <path class="wave-sum" d="M 560 380 L 580 278 Q 605 246 645 268 Q 685 246 710 278 L 750 482 Q 775 514 815 492 Q 855 514 880 482 L 920 278 Q 945 246 985 268 Q 1025 246 1050 278 L 1090 482 Q 1125 512 1180 488" fill="none" stroke="#f97316" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round" />
  <g transform="translate(84, 606)">
    <rect x="0" y="0" width="210" height="44" rx="10" fill="#141821" stroke="rgba(56,189,248,0.45)" />
    <circle cx="24" cy="22" r="6" fill="#38bdf8" />
    <text x="42" y="28" fill="#cbd5e1" font-size="15">基波 sin(ωt)</text>
    <rect x="234" y="0" width="268" height="44" rx="10" fill="#141821" stroke="rgba(249,115,22,0.55)" />
    <circle cx="258" cy="22" r="6" fill="#f97316" />
    <text x="276" y="28" fill="#f8fafc" font-size="15">N=5 谐波叠加合成方波</text>
  </g>
</svg>`,
      },
    ],
  },
  {
    id: 'kinetic-glow-typography',
    title: '灵动文字：霓虹渐变描边片头',
    description: '高对比暖橙品红渐变描边文字 + 漂浮星尘光点 + 底部光条展开，适合频道片头与封面。',
    category: 'brand',
    mode: 'svg',
    aspectRatio: '16:9',
    background: 'midnight',
    stylePreset: 'neon-cyber',
    tags: ['文字动画', '渐变描边', '品牌片头'],
    prompt:
      '制作暗黑霓虹渐变描边文字片头动画：中央大字 MOTION AI 以暖橙到品红再到紫色的渐变描边逐笔勾勒并渐变为实体填充，下方光条从中心向两侧展开，四周点缀缓慢上下漂浮的星尘光点。',
    scenes: [
      {
        id: 'scene-typo-1',
        title: '灵动文字渐变描边',
        durationMs: 5000,
        transition: 'fade',
        subtitle: '',
        stylePreset: 'neon-cyber',
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes strokeTrace {
      0% { stroke-dashoffset: 1800; fill-opacity: 0.14; }
      68% { stroke-dashoffset: 0; fill-opacity: 0.25; }
      100% { stroke-dashoffset: 0; fill-opacity: 1; }
    }
    @keyframes beamExpand {
      0% { transform: scaleX(0); opacity: 0; }
      100% { transform: scaleX(1); opacity: 1; }
    }
    @keyframes floatSpark {
      0%, 100% { transform: translateY(0px); opacity: 0.45; }
      50% { transform: translateY(-16px); opacity: 1; }
    }
    .hero-word { stroke-dasharray: 1800; animation: strokeTrace 2.2s cubic-bezier(0.22, 1, 0.36, 1) both; }
    .beam { transform-box: fill-box; transform-origin: center; animation: beamExpand 0.9s 1.3s ease-out both; }
    .sp1 { animation: floatSpark 2.8s ease-in-out infinite; }
    .sp2 { animation: floatSpark 3.4s 0.6s ease-in-out infinite; }
    .sp3 { animation: floatSpark 2.5s 1.1s ease-in-out infinite; }
  </style>
  <defs>
    <linearGradient id="neonTextGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#f97316" />
      <stop offset="50%" stop-color="#f43f5e" />
      <stop offset="100%" stop-color="#a855f7" />
    </linearGradient>
    <radialGradient id="typoAura" cx="50%" cy="46%" r="48%">
      <stop offset="0%" stop-color="rgba(249,115,22,0.24)" />
      <stop offset="100%" stop-color="rgba(9,10,15,0)" />
    </radialGradient>
  </defs>
  <rect width="1280" height="720" fill="#090a0f" />
  <rect width="1280" height="720" fill="url(#typoAura)" />
  <circle class="sp1" cx="240" cy="210" r="5" fill="#fb923c" />
  <circle class="sp2" cx="1030" cy="230" r="6" fill="#f472b6" />
  <circle class="sp3" cx="960" cy="510" r="4" fill="#38bdf8" />
  <circle class="sp2" cx="310" cy="520" r="4" fill="#fde047" />
  <text class="hero-word" x="640" y="382" text-anchor="middle" fill="url(#neonTextGrad)" stroke="url(#neonTextGrad)" stroke-width="3" font-size="112" font-family="sans-serif" font-weight="900" letter-spacing="8">MOTION AI</text>
  <rect class="beam" x="340" y="426" width="600" height="5" rx="2.5" fill="url(#neonTextGrad)" />
  <text x="640" y="486" text-anchor="middle" fill="#cbd5e1" font-size="22" font-family="monospace" letter-spacing="5">DESIGNED FOR CREATORS · PURE VECTOR</text>
</svg>`,
      },
    ],
  },
  {
    id: 'ai-cost-radar-chart',
    title: '数据可视化：大模型推理吞吐与成本对比',
    description: '环形降本仪表盘 + 错峰生长水平吞吐对比条，适合 AI 评测与商业周报配图。',
    category: 'data',
    mode: 'svg',
    aspectRatio: '16:9',
    background: 'dark-grid',
    stylePreset: 'data-journalism',
    tags: ['数据可视化', '环形仪表', '对比条形图'],
    prompt:
      '用深色数据新闻仪表盘风格制作 2026 主流大模型推理吞吐与单位成本对比动画：左侧为 -82% 暖橙环形降本进度仪表盘，右侧为 4 款主流模型（Gemini 2.5 Flash、Kimi K2 Turbo、DeepSeek V3.2、GLM-4.5 Air）错峰向右生长的水平吞吐对比条。',
    scenes: [
      {
        id: 'scene-cost-1',
        title: '推理成本与吞吐仪表盘',
        durationMs: 5500,
        transition: 'fade',
        subtitle: '',
        stylePreset: 'data-journalism',
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes ringArc {
      0% { stroke-dashoffset: 690; }
      100% { stroke-dashoffset: 124; }
    }
    @keyframes hBar {
      0% { transform: scaleX(0); }
      100% { transform: scaleX(1); }
    }
    @keyframes pulseDot {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.35; }
    }
    .donut { stroke-dasharray: 690; animation: ringArc 1.5s 0.3s cubic-bezier(0.22, 1, 0.36, 1) both; }
    .hb { transform-box: fill-box; transform-origin: left center; }
    .hb1 { animation: hBar 0.85s 0.4s cubic-bezier(0.22, 1, 0.36, 1) both; }
    .hb2 { animation: hBar 0.85s 0.6s cubic-bezier(0.22, 1, 0.36, 1) both; }
    .hb3 { animation: hBar 0.85s 0.8s cubic-bezier(0.22, 1, 0.36, 1) both; }
    .hb4 { animation: hBar 0.85s 1.0s cubic-bezier(0.22, 1, 0.36, 1) both; }
    .live { animation: pulseDot 1.6s ease-in-out infinite; }
  </style>
  <rect width="1280" height="720" fill="#0b0f17" />
  <g>
    <circle class="live" cx="98" cy="84" r="6" fill="#f97316" />
    <text x="118" y="90" fill="#fb923c" font-size="15" font-family="monospace" font-weight="700">BENCHMARK · 2026 LLM INFERENCE</text>
    <text x="88" y="142" fill="#f8fafc" font-size="38" font-weight="800">主流大模型推理吞吐与单位成本对比</text>
  </g>
  <g transform="translate(88, 198)">
    <rect x="0" y="0" width="410" height="440" rx="22" fill="#141821" stroke="rgba(255,255,255,0.09)" stroke-width="1.5" />
    <text x="36" y="48" fill="#9aa4b2" font-size="14" font-family="monospace">UNIT TOKEN COST DROP</text>
    <circle cx="205" cy="226" r="110" fill="none" stroke="#1f2937" stroke-width="22" />
    <circle class="donut" cx="205" cy="226" r="110" fill="none" stroke="#f97316" stroke-width="22" stroke-linecap="round" transform="rotate(-90 205 226)" />
    <text x="205" y="218" text-anchor="middle" fill="#f8fafc" font-size="52" font-weight="900">-82%</text>
    <text x="205" y="256" text-anchor="middle" fill="#9aa4b2" font-size="16">同比去年推理成本</text>
    <text x="205" y="392" text-anchor="middle" fill="#fdba74" font-size="16" font-family="monospace">Cached Input + Speculative Decode</text>
  </g>
  <g transform="translate(534, 198)">
    <rect x="0" y="0" width="658" height="440" rx="22" fill="#141821" stroke="rgba(255,255,255,0.09)" stroke-width="1.5" />
    <text x="36" y="48" fill="#9aa4b2" font-size="14" font-family="monospace">THROUGHPUT (TOKENS / SEC)</text>
    <text x="36" y="106" fill="#f8fafc" font-size="20" font-weight="600">Gemini 2.5 Flash</text>
    <text x="618" y="106" text-anchor="end" fill="#fb923c" font-size="20" font-family="monospace" font-weight="700">248 tok/s</text>
    <rect x="36" y="120" width="582" height="26" rx="13" fill="#1b202c" />
    <rect class="hb hb1" x="36" y="120" width="545" height="26" rx="13" fill="#f97316" />
    <text x="36" y="196" fill="#f8fafc" font-size="20" font-weight="600">Kimi K2 Turbo</text>
    <text x="618" y="196" text-anchor="end" fill="#38bdf8" font-size="20" font-family="monospace" font-weight="700">192 tok/s</text>
    <rect x="36" y="210" width="582" height="26" rx="13" fill="#1b202c" />
    <rect class="hb hb2" x="36" y="210" width="430" height="26" rx="13" fill="#38bdf8" />
    <text x="36" y="286" fill="#f8fafc" font-size="20" font-weight="600">DeepSeek V3.2</text>
    <text x="618" y="286" text-anchor="end" fill="#34d399" font-size="20" font-family="monospace" font-weight="700">164 tok/s</text>
    <rect x="36" y="300" width="582" height="26" rx="13" fill="#1b202c" />
    <rect class="hb hb3" x="36" y="300" width="368" height="26" rx="13" fill="#34d399" />
    <text x="36" y="376" fill="#f8fafc" font-size="20" font-weight="600">GLM-4.5 Air</text>
    <text x="618" y="376" text-anchor="end" fill="#a78bfa" font-size="20" font-family="monospace" font-weight="700">148 tok/s</text>
    <rect x="36" y="390" width="582" height="26" rx="13" fill="#1b202c" />
    <rect class="hb hb4" x="36" y="390" width="332" height="26" rx="13" fill="#a78bfa" />
  </g>
</svg>`,
      },
    ],
  },
];
