import type { IShowcaseTemplate } from '@/types/animation';

function renderAiComputeStackStage(act: 1 | 2 | 3 | 4 | 5): string {
  const layers = [
    { id: 1, tag: 'L1 · SCALING LAW', name: '算力需求指数飙升', kpi: '10× / 年' },
    { id: 2, tag: 'L2 · SILICON & HBM3e', name: '单卡芯片与高带宽显存', kpi: '8 TB/s' },
    { id: 3, tag: 'L3 · 100K GPU FABRIC', name: '十万卡 Spine-Leaf 智算网', kpi: '800G 光互连' },
    { id: 4, tag: 'L4 · LIQUID COOLING', name: '120kW 液冷机柜与绿电', kpi: 'PUE 1.08' },
    { id: 5, tag: 'L5 · TOKEN FLYWHEEL', name: '推理成本暴跌普惠飞轮', kpi: '-95% 成本' },
  ];

  const leftRail = layers
    .map((layer, idx) => {
      const y = idx * 96;
      const isDone = act > layer.id;
      const isCurrent = act === layer.id;
      const stroke = isCurrent ? '#38bdf8' : isDone ? '#10b981' : '#334155';
      const fill = isCurrent
        ? 'rgba(56,189,248,0.18)'
        : isDone
          ? 'rgba(16,185,129,0.12)'
          : '#111827';
      const statusText = isCurrent ? '● ACTIVE' : isDone ? '✓ UNLOCKED' : 'LOCKED';
      const statusColor = isCurrent ? '#7dd3fc' : isDone ? '#6ee7b7' : '#64748b';
      return `<g transform="translate(0, ${y})">
        <rect x="0" y="0" width="356" height="82" rx="14" fill="${fill}" stroke="${stroke}" stroke-width="${isCurrent ? '2.5' : '1.5'}" opacity="${act >= layer.id ? '1' : '0.45'}" />
        <text x="18" y="26" fill="${statusColor}" font-size="11" font-family="monospace" font-weight="700">${layer.tag}</text>
        <text x="338" y="26" text-anchor="end" fill="${statusColor}" font-size="11" font-family="monospace" font-weight="700">${statusText}</text>
        <text x="18" y="54" fill="#f8fafc" font-size="17" font-weight="700">${layer.name}</text>
        <text x="338" y="54" text-anchor="end" fill="#fbbf24" font-size="14" font-family="monospace" font-weight="700">${layer.kpi}</text>
      </g>`;
    })
    .join('');

  const rightContent =
    act === 1
      ? `<text x="32" y="42" fill="#7dd3fc" font-size="14" font-family="monospace" font-weight="700">LAYER 01 VIEWPORT · TRAINING COMPUTE SCALING (FLOPs)</text>
         <text x="32" y="84" fill="#f8fafc" font-size="28" font-weight="800">模型参数与训练算力每 12 个月翻升 10 倍</text>
         <g transform="translate(46, 128)">
           <line x1="0" y1="274" x2="680" y2="274" stroke="#475569" stroke-width="2" />
           <path class="draw-line" d="M 24 256 C 180 250, 320 220, 440 156 C 530 108, 600 54, 654 16" fill="none" stroke="#38bdf8" stroke-width="6" stroke-linecap="round" />
           <circle cx="24" cy="256" r="7" fill="#94a3b8" />
           <text x="48" y="246" fill="#94a3b8" font-size="14" font-family="monospace">2020 · 10²³</text>
           <circle cx="384" cy="182" r="8" fill="#38bdf8" />
           <text x="384" y="212" text-anchor="middle" fill="#7dd3fc" font-size="14" font-family="monospace">2023 · 10²⁵</text>
           <circle cx="654" cy="16" r="11" fill="#f97316" stroke="#fed7aa" stroke-width="3" />
           <text x="626" y="48" text-anchor="end" fill="#fdba74" font-size="16" font-family="monospace" font-weight="800">2026 · 10²⁷ FLOPs</text>
         </g>
         <rect x="32" y="420" width="708" height="44" rx="10" fill="rgba(56,189,248,0.12)" />
         <text x="52" y="447" fill="#bae6fd" font-size="15">因果传导 → 指数级需求倒逼 L2 单卡算力与 HBM3e 显存带宽极限升级</text>`
      : act === 2
        ? `<text x="32" y="42" fill="#7dd3fc" font-size="14" font-family="monospace" font-weight="700">LAYER 02 VIEWPORT · AI ACCELERATOR PACKAGE</text>
           <text x="32" y="84" fill="#f8fafc" font-size="28" font-weight="800">双裸晶 GPU + 8 颗 HBM3e 堆叠打破内存墙</text>
           <g transform="translate(88, 126)">
             <rect x="0" y="0" width="596" height="256" rx="18" fill="#172036" stroke="#38bdf8" stroke-width="2.5" />
             <rect x="196" y="36" width="204" height="184" rx="14" fill="rgba(99,102,241,0.28)" stroke="#818cf8" stroke-width="2.5" />
             <text x="298" y="118" text-anchor="middle" fill="#f8fafc" font-size="24" font-family="monospace" font-weight="800">GPU DIE ×2</text>
             <text x="298" y="150" text-anchor="middle" fill="#c7d2fe" font-size="15" font-family="monospace">FP4 · 20 PFLOPS</text>
             <!-- Left & Right HBM3e Stacks -->
             <rect x="34" y="36" width="124" height="82" rx="10" fill="rgba(16,185,129,0.22)" stroke="#10b981" stroke-width="2" />
             <text x="96" y="83" text-anchor="middle" fill="#6ee7b7" font-size="16" font-family="monospace" font-weight="700">HBM3e ×4</text>
             <rect x="34" y="138" width="124" height="82" rx="10" fill="rgba(16,185,129,0.22)" stroke="#10b981" stroke-width="2" />
             <text x="96" y="185" text-anchor="middle" fill="#6ee7b7" font-size="16" font-family="monospace" font-weight="700">192 GB</text>
             <rect x="438" y="36" width="124" height="82" rx="10" fill="rgba(16,185,129,0.22)" stroke="#10b981" stroke-width="2" />
             <text x="500" y="83" text-anchor="middle" fill="#6ee7b7" font-size="16" font-family="monospace" font-weight="700">HBM3e ×4</text>
             <rect x="438" y="138" width="124" height="82" rx="10" fill="rgba(16,185,129,0.22)" stroke="#10b981" stroke-width="2" />
             <text x="500" y="185" text-anchor="middle" fill="#6ee7b7" font-size="16" font-family="monospace" font-weight="700">8 TB/s</text>
           </g>
           <rect x="32" y="420" width="708" height="44" rx="10" fill="rgba(16,185,129,0.12)" />
           <text x="52" y="447" fill="#a7f3d0" font-size="15">因果传导 → 单卡已达极限，必须向 L3 十万卡高速光互连集群扩展</text>`
        : act === 3
          ? `<text x="32" y="42" fill="#7dd3fc" font-size="14" font-family="monospace" font-weight="700">LAYER 03 VIEWPORT · 100K GPU SPINE-LEAF FABRIC</text>
             <text x="32" y="84" fill="#f8fafc" font-size="28" font-weight="800">800G 无阻塞光网络将十万张 GPU 织成超级计算机</text>
             <g transform="translate(56, 134)">
               <!-- Spine Switches -->
               <rect x="100" y="0" width="180" height="58" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />
               <text x="190" y="35" text-anchor="middle" fill="#7dd3fc" font-size="15" font-family="monospace" font-weight="700">SPINE-01 (800G)</text>
               <rect x="380" y="0" width="180" height="58" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />
               <text x="470" y="35" text-anchor="middle" fill="#7dd3fc" font-size="15" font-family="monospace" font-weight="700">SPINE-02 (800G)</text>
               <!-- Optical Mesh Wires -->
               <g class="pulse-wire" stroke="#22d3ee" stroke-width="2.5">
                 <line x1="190" y1="58" x2="90" y2="174" />
                 <line x1="190" y1="58" x2="330" y2="174" />
                 <line x1="190" y1="58" x2="570" y2="174" />
                 <line x1="470" y1="58" x2="90" y2="174" />
                 <line x1="470" y1="58" x2="330" y2="174" />
                 <line x1="470" y1="58" x2="570" y2="174" />
               </g>
               <!-- Leaf GPU Pods -->
               <rect x="10" y="174" width="160" height="74" rx="12" fill="rgba(99,102,241,0.22)" stroke="#818cf8" stroke-width="2" />
               <text x="90" y="208" text-anchor="middle" fill="#f8fafc" font-size="16" font-weight="700">POD A · 32K</text>
               <text x="90" y="232" text-anchor="middle" fill="#a5b4fc" font-size="12" font-family="monospace">NVLink Domain</text>
               <rect x="250" y="174" width="160" height="74" rx="12" fill="rgba(99,102,241,0.22)" stroke="#818cf8" stroke-width="2" />
               <text x="330" y="208" text-anchor="middle" fill="#f8fafc" font-size="16" font-weight="700">POD B · 32K</text>
               <text x="330" y="232" text-anchor="middle" fill="#a5b4fc" font-size="12" font-family="monospace">All-Reduce Sync</text>
               <rect x="490" y="174" width="160" height="74" rx="12" fill="rgba(99,102,241,0.22)" stroke="#818cf8" stroke-width="2" />
               <text x="570" y="208" text-anchor="middle" fill="#f8fafc" font-size="16" font-weight="700">POD C · 36K</text>
               <text x="570" y="232" text-anchor="middle" fill="#a5b4fc" font-size="12" font-family="monospace">RDMA RoCEv2</text>
             </g>
             <rect x="32" y="420" width="708" height="44" rx="10" fill="rgba(56,189,248,0.12)" />
             <text x="52" y="447" fill="#bae6fd" font-size="15">因果传导 → 十万卡满载功耗超百兆瓦，进入 L4 液冷散热与绿电瓶颈</text>`
          : act === 4
            ? `<text x="32" y="42" fill="#7dd3fc" font-size="14" font-family="monospace" font-weight="700">LAYER 04 VIEWPORT · 120kW LIQUID COOLING RACK</text>
               <text x="32" y="84" fill="#f8fafc" font-size="28" font-weight="800">冷板液冷压低 PUE 至 1.08，扛住 120kW 单柜热密度</text>
               <g transform="translate(54, 130)">
                 <rect x="0" y="0" width="290" height="252" rx="16" fill="#172036" stroke="#38bdf8" stroke-width="2" />
                 <text x="145" y="40" text-anchor="middle" fill="#7dd3fc" font-size="15" font-family="monospace" font-weight="700">LIQUID RACK · 120kW</text>
                 <rect x="34" y="62" width="222" height="36" rx="8" fill="#1e293b" stroke="#0ea5e9" />
                 <rect x="34" y="112" width="222" height="36" rx="8" fill="#1e293b" stroke="#0ea5e9" />
                 <rect x="34" y="162" width="222" height="36" rx="8" fill="#1e293b" stroke="#0ea5e9" />
                 <text x="145" y="230" text-anchor="middle" fill="#38bdf8" font-size="14" font-family="monospace">进液 28°C → 出液 42°C</text>

                 <path class="pulse-wire" d="M 290 80 L 400 80" stroke="#38bdf8" stroke-width="5" />
                 <path class="pulse-wire" d="M 400 176 L 290 176" stroke="#f97316" stroke-width="5" />

                 <rect x="400" y="16" width="260" height="220" rx="16" fill="rgba(16,185,129,0.14)" stroke="#10b981" stroke-width="2" />
                 <text x="530" y="64" text-anchor="middle" fill="#6ee7b7" font-size="14" font-family="monospace" font-weight="700">DATA CENTER EFFICIENCY</text>
                 <text x="530" y="132" text-anchor="middle" fill="#f8fafc" font-size="52" font-family="monospace" font-weight="800">1.08</text>
                 <text x="530" y="170" text-anchor="middle" fill="#a7f3d0" font-size="16">对比风冷 PUE 1.55 省电 30%</text>
                 <text x="530" y="204" text-anchor="middle" fill="#94a3b8" font-size="14">直连核电 / 风光绿电微网</text>
               </g>
               <rect x="32" y="420" width="708" height="44" rx="10" fill="rgba(16,185,129,0.12)" />
               <text x="52" y="447" fill="#a7f3d0" font-size="15">因果传导 → 底层基础设施全部打通，正式触发 L5 推理 Token 成本暴跌</text>`
            : `<text x="32" y="42" fill="#6ee7b7" font-size="14" font-family="monospace" font-weight="700">LAYER 05 VIEWPORT · INFERENCE COST FLYWHEEL</text>
               <text x="32" y="84" fill="#f8fafc" font-size="28" font-weight="800">全栈突破推动每百万 Token 成本暴跌 95%</text>
               <g transform="translate(56, 134)">
                 <rect x="0" y="12" width="310" height="236" rx="18" fill="rgba(16,185,129,0.16)" stroke="#10b981" stroke-width="2.5" />
                 <text x="155" y="62" text-anchor="middle" fill="#6ee7b7" font-size="14" font-family="monospace" font-weight="700">TOKEN COST DROP</text>
                 <text x="155" y="138" text-anchor="middle" fill="#ffffff" font-size="68" font-family="monospace" font-weight="900">-95%</text>
                 <text x="155" y="186" text-anchor="middle" fill="#a7f3d0" font-size="17">$30.00 → $1.50 / 1M Tokens</text>
                 <text x="155" y="220" text-anchor="middle" fill="#94a3b8" font-size="14">24 个月内推理成本降维打击</text>

                 <rect x="350" y="12" width="310" height="236" rx="18" fill="#172036" stroke="#38bdf8" stroke-width="2" />
                 <text x="505" y="62" text-anchor="middle" fill="#7dd3fc" font-size="14" font-family="monospace" font-weight="700">ECOSYSTEM FLYWHEEL</text>
                 <text x="382" y="110" fill="#f8fafc" font-size="17" font-weight="700">① 算力便宜 → Agent 普及</text>
                 <text x="382" y="152" fill="#f8fafc" font-size="17" font-weight="700">② 调用量 100× → 收入爆发</text>
                 <text x="382" y="194" fill="#f8fafc" font-size="17" font-weight="700">③ 反哺 L1–L4 下一代集群</text>
               </g>
               <rect x="32" y="420" width="708" height="44" rx="10" fill="rgba(16,185,129,0.18)" stroke="#10b981" />
               <text x="52" y="447" fill="#6ee7b7" font-size="15" font-weight="700">✓ L1 → L5 全栈算力飞轮闭环完成：AI 正式成为水电级基础设施</text>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes drawLine {
      0% { stroke-dashoffset: 820; }
      100% { stroke-dashoffset: 0; }
    }
    @keyframes wireFlow {
      0% { stroke-dashoffset: 56; }
      100% { stroke-dashoffset: 0; }
    }
    .draw-line { stroke-dasharray: 820; animation: drawLine 1.5s cubic-bezier(0.22, 1, 0.36, 1) both; }
    .pulse-wire { stroke-dasharray: 12 10; animation: wireFlow 1.2s linear infinite; }
  </style>
  <rect width="1280" height="720" fill="#080c16" />

  <!-- Top Header -->
  <g transform="translate(52, 40)">
    <rect x="0" y="0" width="236" height="30" rx="15" fill="rgba(56,189,248,0.16)" stroke="#38bdf8" stroke-width="1.5" />
    <text x="118" y="20" text-anchor="middle" fill="#7dd3fc" font-size="13" font-family="monospace" font-weight="700">LAYER 0${act} / 05 · AI STACK</text>
    <text x="256" y="21" fill="#94a3b8" font-size="15">全球 AI 算力基建 5 层架构逐层解锁</text>
    <text x="0" y="68" fill="#f8fafc" font-size="28" font-weight="800">全球 AI 算力基础设施：从 Scaling Law 到成本飞轮</text>
  </g>

  <!-- Left Persistent 5-Layer Vertical Stack Rail -->
  <g transform="translate(52, 134)">
    ${leftRail}
  </g>

  <!-- Right Live Telemetry Viewport -->
  <g transform="translate(436, 134)">
    <rect x="0" y="0" width="792" height="492" rx="18" fill="#0f172a" stroke="#1e293b" stroke-width="2" />
    ${rightContent}
  </g>
</svg>`;
}

function renderMarsColonyStage(act: 1 | 2 | 3 | 4 | 5): string {
  const stageTitles = [
    '火星殖民 · 第 1 幕：霍曼转移轨道启航，历时 7 个月奔赴火星',
    '第 2 幕：穿透稀薄大气，反推点火精准降落耶泽罗陨石坑',
    '第 3 幕：着陆器就位，充气居住舱 #1 展开并启动 MOXIE 制氧',
    '第 4 幕：承接前哨，冰芯钻井取水 + LED 水培温室舱 #2 投产',
    '第 5 幕：3 穹顶火星城建成，深空激光中继向地球传回信号',
  ];

  const milestones = ['01 转移轨道', '02 精准着陆', '03 制氧居住', '04 水冰农场', '05 火星城市'];
  const railSvg = milestones
    .map((label, idx) => {
      const step = idx + 1;
      const x = idx * 176;
      const fill = act > step ? '#10b981' : act === step ? '#f97316' : '#334155';
      const line =
        idx < 4
          ? `<line x1="${x + 114}" y1="8" x2="${x + 166}" y2="8" stroke="${act > step ? '#10b981' : '#334155'}" stroke-width="2.5" />`
          : '';
      return `<circle cx="${x + 10}" cy="8" r="8" fill="${fill}" />
        <text x="${x + 24}" y="13" fill="#e2e8f0" font-size="13" font-weight="${act === step ? '800' : '500'}">${label}</text>${line}`;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes orbitDash {
      0% { stroke-dashoffset: 680; }
      100% { stroke-dashoffset: 0; }
    }
    @keyframes flameFlicker {
      0%, 100% { transform: scaleY(1); opacity: 0.95; }
      50% { transform: scaleY(1.25); opacity: 0.7; }
    }
    @keyframes laserBeam {
      0% { stroke-dashoffset: 48; }
      100% { stroke-dashoffset: 0; }
    }
    .transfer-arc { stroke-dasharray: 680; animation: orbitDash 1.7s ease-out both; }
    .flame { transform-box: fill-box; transform-origin: top center; animation: flameFlicker 0.55s ease-in-out infinite; }
    .relay { stroke-dasharray: 12 10; animation: laserBeam 1.1s linear infinite; }
  </style>
  <rect width="1280" height="720" fill="#090710" />

  <!-- Top Persistent 5-Stage Mission Flight Bar -->
  <g transform="translate(52, 38)">
    <rect x="0" y="0" width="218" height="30" rx="15" fill="rgba(249,115,22,0.22)" stroke="#f97316" stroke-width="1.5" />
    <text x="109" y="20" text-anchor="middle" fill="#fdba74" font-size="13" font-family="monospace" font-weight="700">SOL 0${act} / 05 · MARS</text>
    <g transform="translate(242, 7)">
      ${railSvg}
    </g>
    <text x="0" y="68" fill="#f8fafc" font-size="27" font-weight="700">${stageTitles[act - 1]}</text>
  </g>

  <!-- Main Persistent Space / Martian Crater Stage -->
  <g transform="translate(52, 132)">
    <rect x="0" y="0" width="1176" height="534" rx="18" fill="${act === 1 ? '#0c0b1a' : '#1b0f0d'}" stroke="#3b221a" stroke-width="2" />
    <!-- Subtle Stars -->
    <g fill="#e2e8f0" opacity="0.65">
      <circle cx="96" cy="54" r="2" />
      <circle cx="234" cy="88" r="1.5" />
      <circle cx="448" cy="48" r="2" />
      <circle cx="712" cy="64" r="1.8" />
      <circle cx="932" cy="44" r="2.2" />
      <circle cx="1090" cy="82" r="1.6" />
    </g>

    ${
      act === 1
        ? `<!-- Act 1: Earth to Mars Hohmann Transfer Orbit -->
           <circle cx="220" cy="294" r="78" fill="#1d4ed8" stroke="#60a5fa" stroke-width="3" />
           <text x="220" y="406" text-anchor="middle" fill="#93c5fd" font-size="18" font-weight="700">地球 EARTH</text>
           <circle cx="956" cy="228" r="64" fill="#c2410c" stroke="#fb923c" stroke-width="3" />
           <text x="956" y="324" text-anchor="middle" fill="#fdba74" font-size="18" font-weight="700">火星 MARS (2.25 亿 km)</text>
           <path class="transfer-arc" d="M 294 268 C 460 112, 710 108, 892 214" fill="none" stroke="#38bdf8" stroke-width="4.5" stroke-linecap="round" />
           <!-- Starship Capsule -->
           <g transform="translate(612, 152) rotate(10)">
             <polygon points="-24,-10 26,0 -24,10 -14,0" fill="#f8fafc" stroke="#38bdf8" stroke-width="2" />
           </g>
           <rect x="348" y="426" width="480" height="64" rx="12" fill="rgba(15,23,42,0.86)" stroke="#38bdf8" stroke-width="1.5" />
           <text x="588" y="454" text-anchor="middle" fill="#7dd3fc" font-size="15" font-family="monospace" font-weight="700">HOHMANN TRANSFER · Δv = 3.6 km/s</text>
           <text x="588" y="476" text-anchor="middle" fill="#cbd5e1" font-size="14">发射窗口每 26 个月开启一次，航程约 210 天</text>`
        : `<!-- Acts 2-5: Exact Same Martian Crater Horizon & Persistent Base Coordinates -->
           <path d="M 0 364 Q 240 318 480 356 T 980 340 L 1176 356 L 1176 534 L 0 534 Z" fill="#6b2814" />
           <path d="M 0 404 Q 320 374 640 404 T 1176 392 L 1176 534 L 0 534 Z" fill="#8c371c" />
           <!-- Earth dot in sky for Act 5 laser relay -->
           <circle cx="1064" cy="78" r="14" fill="#3b82f6" stroke="#93c5fd" stroke-width="2" />
           <text x="1064" y="112" text-anchor="middle" fill="#93c5fd" font-size="12" font-family="monospace">EARTH</text>

           <!-- Persistent Lander (descending in Act 2, parked at exact x=204,y=338 in Acts 3-5) -->
           <g transform="translate(204, ${act === 2 ? 236 : 338})">
             <polygon points="0,-54 24,18 -24,18" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2" />
             <rect x="-12" y="-22" width="24" height="16" rx="4" fill="#38bdf8" />
             <line x1="-22" y1="18" x2="-36" y2="38" stroke="#cbd5e1" stroke-width="4" />
             <line x1="22" y1="18" x2="36" y2="38" stroke="#cbd5e1" stroke-width="4" />
             ${
               act === 2
                 ? '<polygon class="flame" points="-16,20 16,20 0,88" fill="#f97316" /><polygon class="flame" points="-8,20 8,20 0,58" fill="#fde047" />'
                 : '<text x="0" y="56" text-anchor="middle" fill="#fde68a" font-size="13" font-family="monospace">LANDER-01 ✓</text>'
             }
           </g>

           <!-- Act 3+: Habitat Dome #1 + MOXIE O2 Generator (persistent once built) -->
           ${
             act >= 3
               ? `<g transform="translate(454, 376)">
                    <path d="M -88 0 A 88 74 0 0 1 88 0 Z" fill="rgba(56,189,248,0.22)" stroke="#38bdf8" stroke-width="3" />
                    <rect x="-64" y="-32" width="128" height="24" rx="6" fill="#1e293b" />
                    <text x="0" y="-16" text-anchor="middle" fill="#7dd3fc" font-size="13" font-family="monospace" font-weight="700">DOME #1 · HAB</text>
                    <rect x="-148" y="-24" width="52" height="24" rx="5" fill="#10b981" />
                    <text x="-122" y="-8" text-anchor="middle" fill="#052e16" font-size="11" font-family="monospace" font-weight="800">O₂</text>
                    <text x="0" y="28" text-anchor="middle" fill="#bae6fd" font-size="14" font-weight="700">MOXIE 制氧 98% 纯度</text>
                  </g>`
               : ''
           }

           <!-- Act 4+: Ice Drill + LED Hydroponics Dome #2 (persistent once built) -->
           ${
             act >= 4
               ? `<g transform="translate(724, 376)">
                    <path d="M -84 0 A 84 68 0 0 1 84 0 Z" fill="rgba(16,185,129,0.24)" stroke="#10b981" stroke-width="3" />
                    <line x1="-50" y1="-22" x2="50" y2="-22" stroke="#d946ef" stroke-width="4" />
                    <rect x="-56" y="-12" width="112" height="12" rx="4" fill="#22c55e" />
                    <text x="0" y="28" text-anchor="middle" fill="#6ee7b7" font-size="14" font-weight="700">DOME #2 · 水冰钻井 + LED 农场</text>
                    <!-- Underground Ice Drill Shaft -->
                    <rect x="-102" y="-36" width="12" height="104" fill="#38bdf8" />
                    <text x="-112" y="84" text-anchor="middle" fill="#7dd3fc" font-size="12" font-family="monospace">H₂O ICE</text>
                  </g>`
               : ''
           }

           <!-- Act 5: Expanded 3rd Research Dome + Deep Space Laser Relay to Earth -->
           ${
             act === 5
               ? `<g transform="translate(972, 376)">
                    <path d="M -78 0 A 78 64 0 0 1 78 0 Z" fill="rgba(249,115,22,0.24)" stroke="#fb923c" stroke-width="3" />
                    <text x="0" y="-18" text-anchor="middle" fill="#fed7aa" font-size="13" font-family="monospace" font-weight="700">DOME #3 · RELAY</text>
                    <line x1="0" y1="-64" x2="0" y2="-96" stroke="#f8fafc" stroke-width="3" />
                    <circle cx="0" cy="-96" r="6" fill="#22d3ee" />
                    <text x="0" y="28" text-anchor="middle" fill="#fdba74" font-size="14" font-weight="700">火星城 · 激光通信中继</text>
                  </g>
                  <line class="relay" x1="972" y1="280" x2="1064" y2="92" stroke="#22d3ee" stroke-width="4" />
                  <rect x="656" y="42" width="324" height="58" rx="12" fill="rgba(16,185,129,0.2)" stroke="#10b981" stroke-width="2" />
                  <text x="818" y="68" text-anchor="middle" fill="#6ee7b7" font-size="15" font-family="monospace" font-weight="800">MARS BASE ALPHA ONLINE ✓</text>
                  <text x="818" y="89" text-anchor="middle" fill="#ecfdf5" font-size="13">3 穹顶闭环自给 · 激光中继直连地球</text>`
               : ''
           }

           <!-- Persistent Bottom Base Status Strip -->
           <rect x="32" y="454" width="1112" height="54" rx="12" fill="rgba(9,7,16,0.78)" stroke="#7c2d12" stroke-width="1.5" />
           <text x="54" y="487" fill="#fed7aa" font-size="16" font-family="monospace" font-weight="700">${
             act === 2
               ? 'STATUS: RETRO-THRUSTER LANDING · 速度 21,000 km/h → 0 · 耶泽罗陨石坑'
               : act === 3
                 ? 'STATUS: LANDER ✓ · DOME #1 ✓ · 氧气自给率 100% (CO₂ 电解制氧)'
                 : act === 4
                   ? 'STATUS: DOME #1 ✓ · DOME #2 ✓ · 水冰循环 94% · 首季蔬菜收获'
                   : 'STATUS: 3-DOME CITY ✓ · 常驻人口 120 人 · 地火光通信链路已锁定'
           }</text>`
    }
  </g>
</svg>`;
}

export const VIDEO_5ACT_TEMPLATES: IShowcaseTemplate[] = [
  {
    id: 'global-ai-compute-boom-5act',
    title: '全球 AI 算力基建 5 层架构（5 幕）',
    description:
      '5 幕固定左侧 5 层算力栈进度轨 + 右侧实时视口逐层解锁：Scaling Law → 芯片显存 → 十万卡光网 → 液冷 → 成本飞轮。',
    prompt:
      '制作 5 幕深色科技数据风格 AI 算力基建全栈递进动画，左侧固定 L1–L5 架构栈逐层点亮解锁，右侧同步切换对应层实时视口：第 1 幕 Scaling Law 指数曲线；第 2 幕双裸晶 GPU + HBM3e 显存封装；第 3 幕十万卡 800G Spine-Leaf 光互连；第 4 幕 120kW 液冷机柜与 PUE 1.08；第 5 幕推理成本 -95% 普惠飞轮。',
    category: 'data',
    mode: 'video',
    aspectRatio: '16:9',
    background: 'dark-grid',
    stylePreset: 'data-journalism',
    tags: ['5 幕史诗', 'AI 算力', '数据新闻'],
    scenes: [
      {
        id: 'scene-compute5-1',
        title: '01 · L1 Scaling Law 算力爆发',
        durationMs: 4200,
        transition: 'fade',
        subtitle: '第一层：Scaling Law 推动模型训练算力每年翻升 10 倍，点燃全球算力基建浪潮。',
        stylePreset: 'data-journalism',
        svgMarkup: renderAiComputeStackStage(1),
      },
      {
        id: 'scene-compute5-2',
        title: '02 · L2 GPU 与 HBM3e 显存墙',
        durationMs: 4200,
        transition: 'fade',
        subtitle: '第二层：双裸晶 GPU 搭配 8 颗 HBM3e 高带宽堆叠显存，将单卡带宽推至 8 TB/s。',
        stylePreset: 'data-journalism',
        svgMarkup: renderAiComputeStackStage(2),
      },
      {
        id: 'scene-compute5-3',
        title: '03 · L3 十万卡光互连智算网',
        durationMs: 4200,
        transition: 'fade',
        subtitle: '第三层：800G 无阻塞 Spine-Leaf 光网络将十万张 GPU 织成一台统一超级计算机。',
        stylePreset: 'data-journalism',
        svgMarkup: renderAiComputeStackStage(3),
      },
      {
        id: 'scene-compute5-4',
        title: '04 · L4 120kW 液冷与绿电',
        durationMs: 4200,
        transition: 'fade',
        subtitle: '第四层：冷板液冷将 PUE 压低至 1.08，配合绿电微网扛住百兆瓦级算力热密度。',
        stylePreset: 'data-journalism',
        svgMarkup: renderAiComputeStackStage(4),
      },
      {
        id: 'scene-compute5-5',
        title: '05 · L5 Token 成本暴跌飞轮',
        durationMs: 4500,
        transition: 'zoom',
        subtitle: '第五层：全栈突破让推理成本暴跌 95%，反向引爆海量 Agent 应用形成正向飞轮。',
        stylePreset: 'data-journalism',
        svgMarkup: renderAiComputeStackStage(5),
      },
    ],
  },
  {
    id: 'mars-terraforming-5act',
    title: '硬核科幻：火星基地 5 阶段建设（5 幕）',
    description:
      '5 幕同一火星陨石坑基地坐标逐幕扩建：霍曼转移 → 反推着陆 → 1 号制氧穹顶 → 2 号水冰农场 → 3 穹顶火星城激光回传。',
    prompt:
      '制作 5 幕硬核科幻火星基地建设递进动画，顶部固定 5 阶段任务条，第 2 至 5 幕固定同一耶泽罗陨石坑地平线与基地坐标逐幕扩建：第 1 幕地球至火星霍曼转移轨道；第 2 幕飞船反推点火降落陨石坑；第 3 幕保留着陆器，扩建居住穹顶 #1 与 MOXIE 制氧；第 4 幕再增冰芯钻井与 LED 水培舱 #2；第 5 幕建成 3 穹顶火星城并向地球发射激光中继。',
    category: 'edu',
    mode: 'video',
    aspectRatio: '16:9',
    background: 'midnight',
    stylePreset: 'editorial-diagram',
    tags: ['5 幕史诗', '火星探索', '硬核科普'],
    scenes: [
      {
        id: 'scene-mars5-1',
        title: '01 · 霍曼转移奔赴火星',
        durationMs: 4200,
        transition: 'fade',
        subtitle: '第一阶段：抓住每 26 个月一次的发射窗口，星舰沿霍曼转移轨道历时 210 天飞抵火星。',
        stylePreset: 'editorial-diagram',
        svgMarkup: renderMarsColonyStage(1),
      },
      {
        id: 'scene-mars5-2',
        title: '02 · 陨石坑反推精准着陆',
        durationMs: 4200,
        transition: 'fade',
        subtitle: '第二阶段：穿越稀薄火星大气后反推发动机点火减速，精准降落耶泽罗陨石坑。',
        stylePreset: 'editorial-diagram',
        svgMarkup: renderMarsColonyStage(2),
      },
      {
        id: 'scene-mars5-3',
        title: '03 · 1 号穹顶与 MOXIE 制氧',
        durationMs: 4200,
        transition: 'fade',
        subtitle: '第三阶段：着陆器就位后展开充气居住穹顶 #1，并利用 MOXIE 电解火星二氧化碳制氧。',
        stylePreset: 'editorial-diagram',
        svgMarkup: renderMarsColonyStage(3),
      },
      {
        id: 'scene-mars5-4',
        title: '04 · 冰芯取水与 LED 农场',
        durationMs: 4200,
        transition: 'fade',
        subtitle:
          '第四阶段：在原基地旁钻取地下干冰水层，点亮 2 号全人工光 LED 水培温室舱实现食物自给。',
        stylePreset: 'editorial-diagram',
        svgMarkup: renderMarsColonyStage(4),
      },
      {
        id: 'scene-mars5-5',
        title: '05 · 3 穹顶火星城激光回传',
        durationMs: 4500,
        transition: 'zoom',
        subtitle: '第五阶段：3 号科研通信穹顶落成，火星城正式亮灯并向地球发射深空激光中继信号。',
        stylePreset: 'editorial-diagram',
        svgMarkup: renderMarsColonyStage(5),
      },
    ],
  },
];
