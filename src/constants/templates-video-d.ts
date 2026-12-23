import type { IShowcaseTemplate } from '@/types/animation';

function renderBrandFlashStage(act: 1 | 2 | 3): string {
  const slashPath =
    act === 1
      ? 'M 740 0 L 1280 0 L 1280 720 L 540 720 Z'
      : act === 2
        ? 'M 0 0 L 1280 0 L 1280 720 L 0 720 Z'
        : 'M 0 0 L 1280 0 L 1280 96 L 0 96 Z';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes slashSweep {
      0% { transform: translateX(42px); }
      100% { transform: translateX(0); }
    }
    @keyframes punchScale {
      0% { transform: scale(0.86); }
      100% { transform: scale(1); }
    }
    @keyframes pulseRing {
      0%, 100% { transform: scale(1); opacity: 0.7; }
      50% { transform: scale(1.12); opacity: 0.2; }
    }
    .slash { animation: slashSweep 0.65s cubic-bezier(0.22, 1, 0.36, 1) both; }
    .punch { transform-box: fill-box; transform-origin: center; animation: punchScale 0.55s cubic-bezier(0.22, 1, 0.36, 1) both; }
    .ring { transform-box: fill-box; transform-origin: center; animation: pulseRing 1.8s ease-in-out infinite; }
  </style>
  <rect width="1280" height="720" fill="#09090b" />
  <path class="slash" d="${slashPath}" fill="#f97316" />

  <!-- Persistent Top Kinetic Progress Rail -->
  <g transform="translate(56, 34)">
    <rect x="0" y="0" width="184" height="30" rx="15" fill="${act === 2 ? '#09090b' : 'rgba(255,255,255,0.14)'}" />
    <text x="92" y="20" text-anchor="middle" fill="#ffffff" font-size="13" font-family="monospace" font-weight="800">BEAT 0${act} / 03</text>
    <g transform="translate(210, 9)">
      <rect x="0" y="0" width="110" height="10" rx="5" fill="${act >= 1 ? (act === 2 ? '#09090b' : '#ffffff') : 'rgba(255,255,255,0.25)'}" />
      <rect x="124" y="0" width="110" height="10" rx="5" fill="${act >= 2 ? (act === 2 ? '#09090b' : '#ffffff') : 'rgba(255,255,255,0.25)'}" />
      <rect x="248" y="0" width="110" height="10" rx="5" fill="${act === 3 ? '#ffffff' : 'rgba(255,255,255,0.25)'}" />
    </g>
    <text x="1168" y="20" text-anchor="end" fill="${act === 2 ? '#09090b' : '#ffffff'}" font-size="14" font-family="monospace" font-weight="800">PULSE STUDIO · 2026</text>
  </g>

  ${
    act === 1
      ? `<g class="punch">
           <text x="72" y="294" fill="#ffffff" font-size="108" font-family="sans-serif" font-weight="900">THINK</text>
           <text x="72" y="424" fill="#ffffff" font-size="108" font-family="sans-serif" font-weight="900">IN MOTION.</text>
           <text x="76" y="492" fill="#a1a1aa" font-size="24" font-weight="600">斜切橙色色块切入 → 开启品牌速度感</text>
           <text x="820" y="346" fill="#09090b" font-size="54" font-family="monospace" font-weight="900">01 /</text>
           <text x="820" y="414" fill="#09090b" font-size="38" font-weight="900">速度破局</text>
         </g>`
      : act === 2
        ? `<g class="punch">
             <text x="72" y="208" fill="#09090b" font-size="24" font-family="monospace" font-weight="800">SLASH EXPANDED · FULL-SCREEN IMPACT</text>
             <g transform="translate(72, 248)">
               <rect x="0" y="0" width="356" height="270" rx="22" fill="#09090b" />
               <text x="34" y="96" fill="#f97316" font-size="72" font-family="monospace" font-weight="900">10×</text>
               <text x="34" y="156" fill="#ffffff" font-size="28" font-weight="800">矢量制作提速</text>
               <text x="34" y="202" fill="#a1a1aa" font-size="17">一句提示词生成多幕动画</text>

               <rect x="390" y="0" width="356" height="270" rx="22" fill="#09090b" />
               <text x="424" y="96" fill="#f97316" font-size="72" font-family="monospace" font-weight="900">60fps</text>
               <text x="424" y="156" fill="#ffffff" font-size="28" font-weight="800">丝滑帧率输出</text>
               <text x="424" y="202" fill="#a1a1aa" font-size="17">纯 CSS 关键帧零卡顿渲染</text>

               <rect x="780" y="0" width="356" height="270" rx="22" fill="#09090b" />
               <text x="814" y="96" fill="#f97316" font-size="72" font-family="monospace" font-weight="900">4K</text>
               <text x="814" y="156" fill="#ffffff" font-size="28" font-weight="800">无限缩放清晰</text>
               <text x="814" y="202" fill="#a1a1aa" font-size="17">SVG / WebM / GIF 全链路交付</text>
             </g>
           </g>`
        : `<g class="punch" transform="translate(640, 392)">
             <circle class="ring" cx="0" cy="-64" r="108" fill="none" stroke="#f97316" stroke-width="4" />
             <rect x="-78" y="-142" width="156" height="156" rx="38" fill="#f97316" />
             <polygon points="-20,-100 42,-64 -20,-28" fill="#09090b" />
             <text x="0" y="96" text-anchor="middle" fill="#ffffff" font-size="68" font-family="sans-serif" font-weight="900">MOTIONSVG</text>
             <text x="0" y="148" text-anchor="middle" fill="#fdba74" font-size="22" font-family="monospace" font-weight="700">CREATE AT THE SPEED OF THOUGHT</text>
           </g>`
  }
</svg>`;
}

function renderSoftwareWalkthroughStage(act: 1 | 2 | 3): string {
  const stepLabel =
    act === 1
      ? 'STEP 1/3 · AI 识别 3 处静音冗余片段'
      : act === 2
        ? 'STEP 2/3 · 一键磁吸剪除 + 自动生成字幕轨'
        : 'STEP 3/3 · 4K 60fps 渲染导出完成';

  const playheadX = act === 1 ? 260 : act === 2 ? 640 : 1020;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes scanHead {
      0%, 100% { transform: translateX(0); }
      50% { transform: translateX(28px); }
    }
    @keyframes modalIn {
      0% { opacity: 0; transform: scale(0.92); }
      100% { opacity: 1; transform: scale(1); }
    }
    @keyframes blinkWarn {
      0%, 100% { opacity: 0.95; }
      50% { opacity: 0.45; }
    }
    .playhead { animation: scanHead 2.2s ease-in-out infinite; }
    .modal { transform-box: fill-box; transform-origin: center; animation: modalIn 0.6s cubic-bezier(0.22, 1, 0.36, 1) both; }
    .gap-warn { animation: blinkWarn 1.3s ease-in-out infinite; }
  </style>
  <rect width="1280" height="720" fill="#0b101d" />

  <!-- Persistent CutFlow AI Studio Window Chrome -->
  <rect x="52" y="38" width="1176" height="644" rx="20" fill="#111827" stroke="#334155" stroke-width="2" />
  <rect x="52" y="38" width="1176" height="52" rx="20" fill="#1e293b" />
  <circle cx="88" cy="64" r="7" fill="#ef4444" />
  <circle cx="114" cy="64" r="7" fill="#f59e0b" />
  <circle cx="140" cy="64" r="7" fill="#10b981" />
  <text x="182" y="70" fill="#e2e8f0" font-size="16" font-family="monospace" font-weight="700">CutFlow AI Studio · Demo_Launch_2026.cfproj</text>

  <!-- Step Progress Pill inside Header -->
  <rect x="836" y="49" width="368" height="30" rx="15" fill="${act === 3 ? 'rgba(16,185,129,0.22)' : 'rgba(59,130,246,0.22)'}" stroke="${act === 3 ? '#10b981' : '#3b82f6'}" stroke-width="1.5" />
  <text x="1020" y="69" text-anchor="middle" fill="${act === 3 ? '#6ee7b7' : '#93c5fd'}" font-size="13" font-family="monospace" font-weight="700">${stepLabel}</text>

  <!-- Upper Preview Monitor & Inspector (persistent layout) -->
  <g transform="translate(80, 112)">
    <!-- Video Monitor -->
    <rect x="0" y="0" width="736" height="278" rx="14" fill="#090d16" stroke="#334155" stroke-width="1.5" />
    <text x="24" y="34" fill="#64748b" font-size="13" font-family="monospace">PREVIEW MONITOR · 1920×1080 · 60 FPS</text>
    <rect x="188" y="64" width="360" height="148" rx="14" fill="#172033" stroke="#3b82f6" stroke-width="2" />
    <text x="368" y="128" text-anchor="middle" fill="#f8fafc" font-size="28" font-weight="800">AI 产品发布会实录</text>
    <text x="368" y="166" text-anchor="middle" fill="#60a5fa" font-size="16" font-family="monospace">${act === 1 ? 'RAW FOOTAGE · 04:12' : act === 2 ? 'TRIMMED · 02:38 (-38%)' : 'MASTER READY · 02:38'}</text>
    ${
      act >= 2
        ? `<rect x="148" y="226" width="440" height="34" rx="8" fill="rgba(15,23,42,0.9)" stroke="#38bdf8" stroke-width="1.2" />
           <text x="368" y="248" text-anchor="middle" fill="#fde047" font-size="16" font-weight="700">“三秒消除静音片段，自动对齐双语字幕”</text>`
        : ''
    }

    <!-- Right AI Action Panel -->
    <rect x="760" y="0" width="360" height="278" rx="14" fill="#161f32" stroke="#334155" stroke-width="1.5" />
    <text x="784" y="34" fill="#93c5fd" font-size="14" font-family="monospace" font-weight="700">AI COPILOT PIPELINE</text>
    <rect x="784" y="56" width="312" height="58" rx="10" fill="${act === 1 ? 'rgba(239,68,68,0.16)' : 'rgba(16,185,129,0.14)'}" stroke="${act === 1 ? '#ef4444' : '#10b981'}" stroke-width="1.5" />
    <text x="802" y="82" fill="#f8fafc" font-size="15" font-weight="700">1. 智能静音与口癖检测</text>
    <text x="802" y="104" fill="${act === 1 ? '#fca5a5' : '#6ee7b7'}" font-size="13">${act === 1 ? '发现 3 处静音共 94 秒' : '✓ 已全部磁吸清除'}</text>

    <rect x="784" y="128" width="312" height="58" rx="10" fill="${act === 2 ? 'rgba(59,130,246,0.2)' : act === 3 ? 'rgba(16,185,129,0.14)' : '#1e293b'}" stroke="${act === 2 ? '#3b82f6' : act === 3 ? '#10b981' : '#334155'}" stroke-width="1.5" />
    <text x="802" y="154" fill="#f8fafc" font-size="15" font-weight="700">2. 自动打轴与字幕轨生成</text>
    <text x="802" y="176" fill="${act >= 2 ? '#6ee7b7' : '#94a3b8'}" font-size="13">${act === 1 ? '等待粗剪完成...' : '✓ 42 条双语字幕已对齐'}</text>

    <rect x="784" y="200" width="312" height="58" rx="10" fill="${act === 3 ? 'rgba(16,185,129,0.2)' : '#1e293b'}" stroke="${act === 3 ? '#10b981' : '#334155'}" stroke-width="1.5" />
    <text x="802" y="226" fill="#f8fafc" font-size="15" font-weight="700">3. 云端 4K 极速渲染</text>
    <text x="802" y="248" fill="${act === 3 ? '#6ee7b7' : '#94a3b8'}" font-size="13">${act === 3 ? '✓ 100% 导出完成' : '待触发导出'}</text>
  </g>

  <!-- Persistent Bottom Multi-Track Timeline -->
  <g transform="translate(80, 414)">
    <rect x="0" y="0" width="1120" height="240" rx="14" fill="#0d1322" stroke="#334155" stroke-width="1.5" />
    <text x="20" y="28" fill="#64748b" font-size="12" font-family="monospace">TIMELINE TRACKS · V1 VIDEO · A1 AUDIO · T1 SUBTITLES</text>

    <!-- Track Labels -->
    <text x="20" y="82" fill="#93c5fd" font-size="14" font-family="monospace" font-weight="700">V1</text>
    <text x="20" y="146" fill="#6ee7b7" font-size="14" font-family="monospace" font-weight="700">A1</text>
    <text x="20" y="206" fill="#fde047" font-size="14" font-family="monospace" font-weight="700">T1</text>

    ${
      act === 1
        ? `<!-- Act 1: Clips with Red Silent Gaps -->
           <rect x="64" y="54" width="210" height="46" rx="8" fill="#2563eb" />
           <rect class="gap-warn" x="280" y="54" width="118" height="46" rx="8" fill="rgba(239,68,68,0.28)" stroke="#ef4444" stroke-width="2" stroke-dasharray="6 4" />
           <text x="339" y="82" text-anchor="middle" fill="#fca5a5" font-size="12" font-family="monospace">SILENCE 32s</text>
           <rect x="404" y="54" width="220" height="46" rx="8" fill="#2563eb" />
           <rect class="gap-warn" x="630" y="54" width="126" height="46" rx="8" fill="rgba(239,68,68,0.28)" stroke="#ef4444" stroke-width="2" stroke-dasharray="6 4" />
           <text x="693" y="82" text-anchor="middle" fill="#fca5a5" font-size="12" font-family="monospace">SILENCE 38s</text>
           <rect x="762" y="54" width="210" height="46" rx="8" fill="#2563eb" />
           <rect class="gap-warn" x="978" y="54" width="108" height="46" rx="8" fill="rgba(239,68,68,0.28)" stroke="#ef4444" stroke-width="2" stroke-dasharray="6 4" />
           <text x="1032" y="82" text-anchor="middle" fill="#fca5a5" font-size="12" font-family="monospace">GAP 24s</text>
           <!-- Audio track with flat silence lines -->
           <rect x="64" y="118" width="210" height="42" rx="8" fill="#065f46" />
           <rect x="404" y="118" width="220" height="42" rx="8" fill="#065f46" />
           <rect x="762" y="118" width="210" height="42" rx="8" fill="#065f46" />
           <text x="64" y="206" fill="#64748b" font-size="14" font-family="monospace">字幕轨空置 · 等待智能剪辑后自动生成</text>`
        : `<!-- Act 2 & 3: Tightly Snapped Clips + Auto Subtitle Track -->
           <rect x="64" y="54" width="320" height="46" rx="8" fill="#2563eb" stroke="#93c5fd" stroke-width="1.5" />
           <rect x="388" y="54" width="330" height="46" rx="8" fill="#2563eb" stroke="#93c5fd" stroke-width="1.5" />
           <rect x="722" y="54" width="320" height="46" rx="8" fill="#2563eb" stroke="#93c5fd" stroke-width="1.5" />
           <text x="224" y="82" text-anchor="middle" fill="#ffffff" font-size="13" font-family="monospace">CLIP 01 · 已磁吸</text>
           <text x="553" y="82" text-anchor="middle" fill="#ffffff" font-size="13" font-family="monospace">CLIP 02 · 已磁吸</text>
           <text x="882" y="82" text-anchor="middle" fill="#ffffff" font-size="13" font-family="monospace">CLIP 03 · 已磁吸</text>
           <rect x="64" y="118" width="978" height="42" rx="8" fill="#059669" />
           <text x="553" y="144" text-anchor="middle" fill="#ecfdf5" font-size="13" font-family="monospace">AUDIO NORMALIZED · -14 LUFS</text>
           <rect x="64" y="178" width="230" height="38" rx="8" fill="rgba(250,204,21,0.22)" stroke="#facc15" stroke-width="1.5" />
           <rect x="304" y="178" width="280" height="38" rx="8" fill="rgba(250,204,21,0.22)" stroke="#facc15" stroke-width="1.5" />
           <rect x="594" y="178" width="240" height="38" rx="8" fill="rgba(250,204,21,0.22)" stroke="#facc15" stroke-width="1.5" />
           <rect x="844" y="178" width="198" height="38" rx="8" fill="rgba(250,204,21,0.22)" stroke="#facc15" stroke-width="1.5" />
           <text x="179" y="202" text-anchor="middle" fill="#fef08a" font-size="13">开场痛点引入</text>
           <text x="444" y="202" text-anchor="middle" fill="#fef08a" font-size="13">AI 消除静音演示</text>
           <text x="714" y="202" text-anchor="middle" fill="#fef08a" font-size="13">双语字幕自动对齐</text>
           <text x="943" y="202" text-anchor="middle" fill="#fef08a" font-size="13">4K 极速成片</text>`
    }

    <!-- Persistent Moving Playhead -->
    <g class="playhead">
      <line x1="${playheadX - 80}" y1="36" x2="${playheadX - 80}" y2="230" stroke="#f43f5e" stroke-width="3" />
      <polygon points="${playheadX - 88},36 ${playheadX - 72},36 ${playheadX - 80},48" fill="#f43f5e" />
    </g>
  </g>

  ${
    act === 3
      ? `<!-- Act 3: Export Complete Modal Overlay on top of the exact same workspace -->
         <rect x="52" y="90" width="1176" height="592" rx="18" fill="rgba(9,13,22,0.58)" />
         <g class="modal" transform="translate(360, 210)">
           <rect x="0" y="0" width="560" height="300" rx="22" fill="#131c2e" stroke="#10b981" stroke-width="3" />
           <circle cx="280" cy="84" r="38" fill="rgba(16,185,129,0.2)" stroke="#10b981" stroke-width="3" />
           <path d="M 262 84 L 275 97 L 300 70" fill="none" stroke="#34d399" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" />
           <text x="280" y="160" text-anchor="middle" fill="#f8fafc" font-size="28" font-weight="800">导出完成 · 100%</text>
           <text x="280" y="196" text-anchor="middle" fill="#94a3b8" font-size="16" font-family="monospace">Demo_Launch_4K60.mp4 · 142 MB · 耗时 8.4s</text>
           <rect x="56" y="224" width="448" height="16" rx="8" fill="#10b981" />
           <text x="280" y="272" text-anchor="middle" fill="#6ee7b7" font-size="15" font-weight="700">✓ 已同步至云端素材库，可直接发布</text>
         </g>`
      : ''
  }
</svg>`;
}

function renderSmartFactoryStage(act: 1 | 2 | 3): string {
  const agvX = act === 1 ? 266 : act === 2 ? 620 : 976;
  const agvY = act === 1 ? 412 : act === 2 ? 344 : 276;
  const titleText =
    act === 1
      ? '智慧工厂数字孪生：Zone 1 原料入库与 AGV 领料'
      : act === 2
        ? '承接上幕：AGV 驶入 Zone 2 机械臂焊接与激光质检'
        : '全线闭环：成品抵达 Zone 3 智能出库，OEE 达 98.4%';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes trackPulse {
      0% { stroke-dashoffset: 60; }
      100% { stroke-dashoffset: 0; }
    }
    @keyframes agvFloat {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-5px); }
    }
    @keyframes laserSweep {
      0%, 100% { opacity: 0.95; }
      50% { opacity: 0.25; }
    }
    .track-flow { stroke-dasharray: 14 10; animation: trackPulse 1.2s linear infinite; }
    .agv { animation: agvFloat 1.9s ease-in-out infinite; }
    .laser { animation: laserSweep 0.9s ease-in-out infinite; }
  </style>
  <rect width="1280" height="720" fill="#080f1c" />

  <!-- Top Step Progress Rail -->
  <g transform="translate(56, 42)">
    <rect x="0" y="0" width="234" height="32" rx="16" fill="rgba(34,211,238,0.16)" stroke="#22d3ee" stroke-width="1.5" />
    <text x="117" y="21" text-anchor="middle" fill="#67e8f9" font-size="13" font-family="monospace" font-weight="700">ZONE 0${act} / 03 · TWIN</text>
    <g transform="translate(264, 8)">
      <circle cx="10" cy="8" r="8" fill="${act > 1 ? '#10b981' : '#22d3ee'}" />
      <text x="26" y="13" fill="#e2e8f0" font-size="14" font-weight="${act === 1 ? '800' : '500'}">Zone 1 原料上料</text>
      <line x1="150" y1="8" x2="206" y2="8" stroke="${act > 1 ? '#10b981' : '#334155'}" stroke-width="2.5" />
      <circle cx="218" cy="8" r="8" fill="${act > 2 ? '#10b981' : act === 2 ? '#f59e0b' : '#334155'}" />
      <text x="234" y="13" fill="#e2e8f0" font-size="14" font-weight="${act === 2 ? '800' : '500'}">Zone 2 焊接质检</text>
      <line x1="358" y1="8" x2="414" y2="8" stroke="${act > 2 ? '#10b981' : '#334155'}" stroke-width="2.5" />
      <circle cx="426" cy="8" r="8" fill="${act === 3 ? '#10b981' : '#334155'}" />
      <text x="442" y="13" fill="#e2e8f0" font-size="14" font-weight="${act === 3 ? '800' : '500'}">Zone 3 智能出库</text>
    </g>
    <text x="0" y="72" fill="#f8fafc" font-size="30" font-weight="700">${titleText}</text>
  </g>

  <!-- Persistent Isometric 3D Factory Floor -->
  <g transform="translate(40, 134)">
    <!-- Floor Base Polygon -->
    <polygon points="80,350 600,110 1120,250 600,520" fill="#101a2e" stroke="#1e3a5f" stroke-width="2.5" />
    <!-- Isometric Grid Lines -->
    <g stroke="rgba(56,189,248,0.14)" stroke-width="1">
      <line x1="210" y1="290" x2="730" y2="452" />
      <line x1="340" y1="230" x2="860" y2="386" />
      <line x1="470" y1="170" x2="990" y2="318" />
      <line x1="210" y1="392" x2="730" y2="145" />
      <line x1="340" y1="435" x2="860" y2="180" />
      <line x1="470" y1="478" x2="990" y2="215" />
    </g>

    <!-- Persistent Cyan AGV Guide Track across Zone 1 -> Zone 2 -> Zone 3 -->
    <polyline points="226,278 580,210 936,142" fill="none" stroke="rgba(34,211,238,0.28)" stroke-width="16" stroke-linecap="round" />
    <polyline class="track-flow" points="226,278 580,210 936,142" fill="none" stroke="#22d3ee" stroke-width="4" stroke-linecap="round" />

    <!-- Zone 1: Raw Material Rack -->
    <g transform="translate(152, 238)">
      <polygon points="0,42 74,10 148,42 74,74" fill="${act === 1 ? 'rgba(34,211,238,0.26)' : 'rgba(16,185,129,0.16)'}" stroke="${act === 1 ? '#22d3ee' : '#10b981'}" stroke-width="2.5" />
      <rect x="28" y="-36" width="92" height="54" rx="8" fill="#1e293b" stroke="${act === 1 ? '#22d3ee' : '#10b981'}" stroke-width="2" />
      <text x="74" y="-4" text-anchor="middle" fill="#f8fafc" font-size="14" font-family="monospace" font-weight="700">ZONE 1</text>
      <text x="74" y="96" text-anchor="middle" fill="${act === 1 ? '#67e8f9' : '#6ee7b7'}" font-size="15" font-weight="700">${act === 1 ? '● 原料装载中' : '✓ 上料完成'}</text>
    </g>

    <!-- Zone 2: Robotic Welding & Laser QC -->
    <g transform="translate(506, 170)">
      <polygon points="0,42 74,10 148,42 74,74" fill="${act === 2 ? 'rgba(245,158,11,0.26)' : act === 3 ? 'rgba(16,185,129,0.16)' : 'rgba(51,65,85,0.28)'}" stroke="${act === 2 ? '#f59e0b' : act === 3 ? '#10b981' : '#475569'}" stroke-width="2.5" />
      <rect x="28" y="-46" width="92" height="62" rx="8" fill="#1e293b" stroke="${act === 2 ? '#f59e0b' : act === 3 ? '#10b981' : '#475569'}" stroke-width="2" />
      <text x="74" y="-10" text-anchor="middle" fill="#f8fafc" font-size="14" font-family="monospace" font-weight="700">ZONE 2</text>
      ${act === 2 ? '<line class="laser" x1="74" y1="16" x2="74" y2="54" stroke="#f59e0b" stroke-width="5" />' : ''}
      <text x="74" y="96" text-anchor="middle" fill="${act === 2 ? '#fbbf24' : act === 3 ? '#6ee7b7' : '#94a3b8'}" font-size="15" font-weight="700">${act === 1 ? '待机：机械臂焊接' : act === 2 ? '● 焊接 + 激光质检' : '✓ 良品率 99.92%'}</text>
    </g>

    <!-- Zone 3: Automated Dispatch Bay -->
    <g transform="translate(862, 102)">
      <polygon points="0,42 74,10 148,42 74,74" fill="${act === 3 ? 'rgba(16,185,129,0.28)' : 'rgba(51,65,85,0.28)'}" stroke="${act === 3 ? '#10b981' : '#475569'}" stroke-width="2.5" />
      <rect x="28" y="-40" width="92" height="58" rx="8" fill="#1e293b" stroke="${act === 3 ? '#10b981' : '#475569'}" stroke-width="2" />
      <text x="74" y="-6" text-anchor="middle" fill="#f8fafc" font-size="14" font-family="monospace" font-weight="700">ZONE 3</text>
      <text x="74" y="96" text-anchor="middle" fill="${act === 3 ? '#6ee7b7' : '#94a3b8'}" font-size="15" font-weight="700">${act === 3 ? '● 成品自动出库' : '待机：智能分拣'}</text>
    </g>
  </g>

  <!-- Persistent AGV Robot Moving Along Exact Coordinates -->
  <g class="agv" transform="translate(${agvX}, ${agvY})">
    <rect x="-34" y="-14" width="68" height="28" rx="8" fill="#0ea5e9" stroke="#e0f2fe" stroke-width="2" />
    <rect x="-22" y="-32" width="44" height="20" rx="5" fill="${act === 1 ? '#94a3b8' : act === 2 ? '#f59e0b' : '#10b981'}" />
    <text x="0" y="5" text-anchor="middle" fill="#082f49" font-size="12" font-family="monospace" font-weight="800">AGV-07</text>
  </g>

  <!-- Persistent Bottom Telemetry Bar -->
  <g transform="translate(56, 594)">
    <rect x="0" y="0" width="1168" height="84" rx="14" fill="#111a2e" stroke="#1e3a5f" stroke-width="1.5" />
    <text x="28" y="32" fill="#94a3b8" font-size="12" font-family="monospace">BATCH #2026-A09 · REAL-TIME DIGITAL TWIN TELEMETRY</text>
    <text x="28" y="64" fill="#f8fafc" font-size="22" font-family="monospace" font-weight="800">${act === 1 ? 'POS: ZONE 1 · LOAD: 100%' : act === 2 ? 'POS: ZONE 2 · WELD: 1,420°C · QC PASS' : 'POS: ZONE 3 · DISPATCHED · OEE 98.4%'}</text>
    <rect x="920" y="22" width="220" height="40" rx="10" fill="${act === 3 ? 'rgba(16,185,129,0.2)' : 'rgba(34,211,238,0.16)'}" stroke="${act === 3 ? '#10b981' : '#22d3ee'}" stroke-width="1.5" />
    <text x="1030" y="47" text-anchor="middle" fill="${act === 3 ? '#6ee7b7' : '#67e8f9'}" font-size="15" font-family="monospace" font-weight="700">${act === 1 ? 'CYCLE: 00:18' : act === 2 ? 'CYCLE: 00:42' : 'CYCLE: 01:05 ✓'}</text>
  </g>
</svg>`;
}

function renderVintageVlogStage(act: 1 | 2 | 3): string {
  const timeStamp = act === 1 ? '07:42 AM' : act === 2 ? '16:35 PM' : '20:15 PM';
  const sceneTitle =
    act === 1
      ? '晨光京都：鸭川电车驶过薄雾晨曦'
      : act === 2
        ? '黄昏伏见：落日穿过朱红鸟居与飘落红枫'
        : '夜色暗房：全天 3 张胶片拍立得定格显影';

  const perforations = Array.from({ length: 14 }, (_, idx) => {
    const x = 68 + idx * 84;
    return `<rect x="${x}" y="18" width="44" height="22" rx="4" fill="#09090b" /><rect x="${x}" y="680" width="44" height="22" rx="4" fill="#09090b" />`;
  }).join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes tramGlide {
      0%, 100% { transform: translateX(0); }
      50% { transform: translateX(22px); }
    }
    @keyframes leafFall {
      0%, 100% { transform: translateY(0) rotate(0deg); }
      50% { transform: translateY(14px) rotate(12deg); }
    }
    @keyframes polaroidPop {
      0% { opacity: 0.2; transform: translateY(18px); }
      100% { opacity: 1; transform: translateY(0); }
    }
    .tram { animation: tramGlide 3s ease-in-out infinite; }
    .leaf { transform-box: fill-box; transform-origin: center; animation: leafFall 2.4s ease-in-out infinite; }
    .p1 { animation: polaroidPop 0.6s 0.1s ease-out both; }
    .p2 { animation: polaroidPop 0.6s 0.45s ease-out both; }
    .p3 { animation: polaroidPop 0.6s 0.8s ease-out both; }
  </style>
  <!-- Persistent 35mm Filmstrip Housing -->
  <rect width="1280" height="720" fill="#181512" />
  ${perforations}

  <!-- Inner Warm Film Frame -->
  <rect x="64" y="60" width="1152" height="600" rx="14" fill="${act === 1 ? '#f5ead6' : act === 2 ? '#2c1816' : '#1f1a17'}" stroke="#d97706" stroke-width="2" />

  <!-- Persistent Top Film Exposure & Timestamp Strip -->
  <g transform="translate(92, 82)">
    <text x="0" y="20" fill="${act === 1 ? '#78350f' : '#fcd34d'}" font-size="14" font-family="monospace" font-weight="800">KODAK PORTRA 400 · KYOTO ROLL #08 · FRAME 0${act}/03</text>
    <rect x="934" y="-4" width="162" height="32" rx="8" fill="rgba(217,119,6,0.22)" stroke="#f59e0b" stroke-width="1.5" />
    <text x="1015" y="17" text-anchor="middle" fill="${act === 1 ? '#92400e' : '#fef3c7'}" font-size="15" font-family="monospace" font-weight="800">${timeStamp}</text>
    <text x="0" y="64" fill="${act === 1 ? '#29150a' : '#fef3c7'}" font-size="30" font-family="Georgia, serif" font-weight="700">${sceneTitle}</text>
  </g>

  <!-- Main Film Exposure Area -->
  ${
    act === 1
      ? `<g transform="translate(92, 168)">
           <rect x="0" y="0" width="1096" height="456" rx="12" fill="#e7d9bf" />
           <!-- Morning Sun & Misty Mountains -->
           <circle cx="880" cy="110" r="56" fill="#fbbf24" opacity="0.88" />
           <path d="M 0 278 Q 220 156 460 250 T 1096 226 L 1096 456 L 0 456 Z" fill="#94a3b8" opacity="0.55" />
           <rect x="0" y="328" width="1096" height="128" fill="#7dd3fc" opacity="0.45" />
           <!-- Bridge & Gliding Kyoto Tram -->
           <rect x="0" y="286" width="1096" height="16" fill="#57534e" />
           <g class="tram" transform="translate(270, 214)">
             <rect x="0" y="0" width="320" height="72" rx="14" fill="#15803d" stroke="#fef3c7" stroke-width="2" />
             <rect x="26" y="16" width="58" height="30" rx="5" fill="#fef3c7" />
             <rect x="100" y="16" width="58" height="30" rx="5" fill="#fef3c7" />
             <rect x="174" y="16" width="58" height="30" rx="5" fill="#fef3c7" />
             <rect x="248" y="16" width="46" height="30" rx="5" fill="#fef3c7" />
           </g>
           <text x="28" y="424" fill="#451a03" font-size="18" font-family="monospace" font-weight="700">EXPOSURE 01 · 鸭川晨雾 · 1/250s f/2.8</text>
         </g>`
      : act === 2
        ? `<g transform="translate(92, 168)">
             <rect x="0" y="0" width="1096" height="456" rx="12" fill="#451a17" />
             <!-- Warm Sunset Glow -->
             <circle cx="548" cy="240" r="136" fill="#f97316" opacity="0.72" />
             <!-- Vermilion Torii Gate -->
             <rect x="330" y="114" width="436" height="24" rx="6" fill="#dc2626" />
             <rect x="366" y="164" width="364" height="18" rx="4" fill="#dc2626" />
             <rect x="404" y="138" width="26" height="270" fill="#b91c1c" />
             <rect x="666" y="138" width="26" height="270" fill="#b91c1c" />
             <!-- Drifting Maple Leaves -->
             <circle class="leaf" cx="240" cy="148" r="10" fill="#fb923c" />
             <circle class="leaf" cx="842" cy="186" r="12" fill="#f87171" />
             <circle class="leaf" cx="764" cy="284" r="9" fill="#fbbf24" />
             <text x="28" y="424" fill="#fde68a" font-size="18" font-family="monospace" font-weight="700">EXPOSURE 02 · 伏见黄昏 · 1/125s f/2.0</text>
           </g>`
        : `<g transform="translate(92, 174)">
             <!-- 3 Developed Polaroids recapping Frame 01, Frame 02, and Frame 03 Night Lantern -->
             <g class="p1" transform="translate(26, 20) rotate(-3)">
               <rect x="0" y="0" width="318" height="392" rx="10" fill="#fafaf9" />
               <rect x="20" y="20" width="278" height="278" rx="6" fill="#e7d9bf" />
               <rect x="62" y="148" width="194" height="46" rx="10" fill="#15803d" />
               <text x="159" y="344" text-anchor="middle" fill="#44403c" font-size="20" font-family="Georgia, serif" font-weight="700">07:42 鸭川电车</text>
             </g>
             <g class="p2" transform="translate(388, 12) rotate(2)">
               <rect x="0" y="0" width="318" height="392" rx="10" fill="#fafaf9" />
               <rect x="20" y="20" width="278" height="278" rx="6" fill="#451a17" />
               <circle cx="159" cy="154" r="64" fill="#f97316" opacity="0.78" />
               <rect x="74" y="96" width="170" height="16" fill="#dc2626" />
               <rect x="102" y="112" width="16" height="148" fill="#b91c1c" />
               <rect x="200" y="112" width="16" height="148" fill="#b91c1c" />
               <text x="159" y="344" text-anchor="middle" fill="#44403c" font-size="20" font-family="Georgia, serif" font-weight="700">16:35 伏见落日</text>
             </g>
             <g class="p3" transform="translate(752, 24) rotate(-2)">
               <rect x="0" y="0" width="318" height="392" rx="10" fill="#fafaf9" />
               <rect x="20" y="20" width="278" height="278" rx="6" fill="#1e1b4b" />
               <ellipse cx="159" cy="148" rx="44" ry="62" fill="#f59e0b" stroke="#fef3c7" stroke-width="3" />
               <text x="159" y="156" text-anchor="middle" fill="#451a03" font-size="26" font-weight="800">京都</text>
               <text x="159" y="344" text-anchor="middle" fill="#44403c" font-size="20" font-family="Georgia, serif" font-weight="700">20:15 祇园灯笼</text>
             </g>
           </g>`
  }
</svg>`;
}

export const VIDEO_BATCH_D_TEMPLATES: IShowcaseTemplate[] = [
  {
    id: 'brand-flash-typography-video',
    title: '品牌快闪：斜切橙幕动能片头',
    description:
      '3 幕统一视觉母题演进：同一斜切活力橙色块从右半屏切入 → 铺满全屏打 KPI → 收束为品牌徽标。',
    prompt:
      '制作 3 幕 Keynote 动能快闪品牌片头，用同一块活力橙几何色块贯穿三幕形变：第 1 幕黑橙斜切分屏打出 THINK IN MOTION；第 2 幕橙色色块扩张铺满全屏，三张纯黑大字卡片打出 10× / 60fps / 4K 核心数据；第 3 幕色块收束为顶部条带与居中播放徽标，完成品牌定版。',
    category: 'brand',
    mode: 'video',
    aspectRatio: '16:9',
    background: 'dark-grid',
    stylePreset: 'keynote-kinetic',
    tags: ['多场景解说', '品牌快闪', '动能排版'],
    scenes: [
      {
        id: 'scene-flash-1',
        title: '01 · 黑橙斜切开场',
        durationMs: 3600,
        transition: 'slide-left',
        subtitle: '第一拍：斜切活力橙色块高速切入，用极简大字奠定品牌动能节奏。',
        stylePreset: 'keynote-kinetic',
        svgMarkup: renderBrandFlashStage(1),
      },
      {
        id: 'scene-flash-2',
        title: '02 · 橙幕满屏数据冲击',
        durationMs: 3800,
        transition: 'zoom',
        subtitle: '第二拍：同一橙色色块扩张铺满全屏，10× 效率、60fps 与 4K 指标强力定焦。',
        stylePreset: 'keynote-kinetic',
        svgMarkup: renderBrandFlashStage(2),
      },
      {
        id: 'scene-flash-3',
        title: '03 · 徽标收束定版',
        durationMs: 4000,
        transition: 'fade',
        subtitle: '第三拍：色块收束为居中播放徽标与品牌字标，完成高记忆度片尾落版。',
        stylePreset: 'keynote-kinetic',
        svgMarkup: renderBrandFlashStage(3),
      },
    ],
  },
  {
    id: 'software-feature-walkthrough',
    title: '软件演示：AI 剪辑工作台全流程',
    description:
      '3 幕固定同一剪辑软件界面实时操作：标红静音片段 → 磁吸剪除并生成字幕轨 → 弹出 4K 导出完成弹窗。',
    prompt:
      '制作 3 幕高质感 SaaS 软件功能演示动画，全程固定同一 CutFlow AI Studio 窗口与时间轴：第 1 幕时间轴高亮标红 3 处静音冗余片段；第 2 幕一键磁吸剪除红色空白并自动生成 T1 双语字幕轨，播放头同步右移；第 3 幕在原工作台上方弹出 4K 60fps 导出 100% 完成弹窗。',
    category: 'product',
    mode: 'video',
    aspectRatio: '16:9',
    background: 'dark-grid',
    stylePreset: 'cursor-demo',
    tags: ['多场景解说', '软件演示', 'SaaS'],
    scenes: [
      {
        id: 'scene-soft-1',
        title: '01 · AI 识别静音冗余',
        durationMs: 4200,
        transition: 'fade',
        subtitle: '导入原始素材后，AI Copilot 自动扫描时间轴并标红 3 处共 94 秒的静音片段。',
        stylePreset: 'cursor-demo',
        svgMarkup: renderSoftwareWalkthroughStage(1),
      },
      {
        id: 'scene-soft-2',
        title: '02 · 磁吸剪除与自动字幕',
        durationMs: 4200,
        transition: 'fade',
        subtitle: '一键清除红色静音后，视频片段自动无缝磁吸拼接，同时在 T1 轨道生成对齐双语字幕。',
        stylePreset: 'cursor-demo',
        svgMarkup: renderSoftwareWalkthroughStage(2),
      },
      {
        id: 'scene-soft-3',
        title: '03 · 云端 4K 极速导出',
        durationMs: 4200,
        transition: 'zoom',
        subtitle: '确认成片后点击导出，云端仅用 8.4 秒即可渲染输出 4K 60fps 成品视频。',
        stylePreset: 'cursor-demo',
        svgMarkup: renderSoftwareWalkthroughStage(3),
      },
    ],
  },
  {
    id: 'smart-factory-3d-tour',
    title: '工业孪生：智慧工厂 3D 产线巡游',
    description:
      '3 幕同一等距 3D 工厂沙盘与青色轨道：AGV-07 从 Zone 1 上料 → Zone 2 焊接质检 → Zone 3 智能出库。',
    prompt:
      '制作 3 幕工业数字孪生 3D 等距产线递进动画，固定同一张等距工厂地板、青色 AGV 导引轨与底部遥测栏：第 1 幕 AGV-07 在 Zone 1 完成原料装载；第 2 幕同一辆 AGV 沿轨道驶入 Zone 2 接受机械臂焊接与激光质检；第 3 幕驶抵 Zone 3 自动出库，顶部进度轨与 OEE 98.4% 同步点亮。',
    category: 'tech',
    mode: 'video',
    aspectRatio: '16:9',
    background: 'dark-grid',
    stylePreset: 'minimal-tech',
    tags: ['多场景解说', '数字孪生', '智能制造'],
    scenes: [
      {
        id: 'scene-factory-1',
        title: '01 · Zone 1 原料装载',
        durationMs: 4200,
        transition: 'fade',
        subtitle: '在等距数字孪生车间中，AGV-07 准点抵达 Zone 1 料架完成批次原料自动装载。',
        stylePreset: 'minimal-tech',
        svgMarkup: renderSmartFactoryStage(1),
      },
      {
        id: 'scene-factory-2',
        title: '02 · Zone 2 焊接与激光质检',
        durationMs: 4200,
        transition: 'slide-left',
        subtitle: '沿青色导引轨驶入 Zone 2 后，机械臂与激光视觉质检协同作业，实时反馈良品率。',
        stylePreset: 'minimal-tech',
        svgMarkup: renderSmartFactoryStage(2),
      },
      {
        id: 'scene-factory-3',
        title: '03 · Zone 3 自动出库闭环',
        durationMs: 4200,
        transition: 'zoom',
        subtitle: '合格成品由同一 AGV 运抵 Zone 3 自动分拣出库，全线 OEE 设备综合效率达 98.4%。',
        stylePreset: 'minimal-tech',
        svgMarkup: renderSmartFactoryStage(3),
      },
    ],
  },
  {
    id: 'vintage-travel-vlog-video',
    title: '复古胶片：京都一日光影 Vlog',
    description:
      '3 幕固定 35mm 胶片齿孔框随时间轴推进：07:42 晨雾电车 → 16:35 黄昏鸟居 → 20:15 三张拍立得显影。',
    prompt:
      '制作 3 幕复古 35mm 胶片风京都一日 Vlog 动画，全程固定上下胶片齿孔边框与时间戳：第 1 幕 07:42 晨雾中驶过鸭川的京都绿电车；第 2 幕 16:35 伏见朱红鸟居与落日红枫；第 3 幕 20:15 暗房桌面上将前两幕画面与祇园夜灯显影为 3 张串联拍立得相片。',
    category: 'brand',
    mode: 'video',
    aspectRatio: '16:9',
    background: 'midnight',
    stylePreset: 'editorial-diagram',
    tags: ['多场景解说', '复古胶片', '旅行 Vlog'],
    scenes: [
      {
        id: 'scene-vlog-1',
        title: '01 · 07:42 晨雾鸭川电车',
        durationMs: 4200,
        transition: 'fade',
        subtitle: '清晨 07:42，按下第一卷快门，记录薄雾中的京都绿色电车缓缓驶过鸭川。',
        stylePreset: 'editorial-diagram',
        svgMarkup: renderVintageVlogStage(1),
      },
      {
        id: 'scene-vlog-2',
        title: '02 · 16:35 黄昏伏见鸟居',
        durationMs: 4200,
        transition: 'fade',
        subtitle: '午后 16:35，夕阳穿透朱红鸟居，漫天暖橙余晖与飘落红枫被定格在第二帧。',
        stylePreset: 'editorial-diagram',
        svgMarkup: renderVintageVlogStage(2),
      },
      {
        id: 'scene-vlog-3',
        title: '03 · 20:15 暗房拍立得显影',
        durationMs: 4500,
        transition: 'zoom',
        subtitle: '夜晚 20:15，前两幕的清晨电车、黄昏鸟居与祇园夜灯一同显影为三张旅行拍立得。',
        stylePreset: 'editorial-diagram',
        svgMarkup: renderVintageVlogStage(3),
      },
    ],
  },
];
