import type { IShowcaseTemplate } from '@/types/animation';

function renderAgeOfDiscoveryStage(act: 1 | 2 | 3): string {
  const step1Done = act > 1;
  const step2Done = act > 2;
  const leg1Active = act === 1;
  const leg2Active = act === 2;
  const leg3Active = act === 3;

  const badgeText =
    act === 1
      ? 'STAGE 1/3 · 1488 突破好望角'
      : act === 2
        ? 'STAGE 2/3 · 1498 穿越印度洋'
        : 'STAGE 3/3 · 1499 满载返航闭环';

  const titleText =
    act === 1
      ? '大航海时代：沿非洲西岸南下绕过好望角'
      : act === 2
        ? '承接上幕：从好望角乘季风直抵印度卡利卡特'
        : '航线闭环：香料满载返航里斯本，全球贸易开启';

  const shipX = act === 1 ? 570 : act === 2 ? 930 : 280;
  const shipY = act === 1 ? 548 : act === 2 ? 412 : 252;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes drawLeg {
      0% { stroke-dashoffset: 620; }
      100% { stroke-dashoffset: 0; }
    }
    @keyframes shipBob {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-6px); }
    }
    @keyframes pulseBeacon {
      0%, 100% { opacity: 0.95; transform: scale(1); }
      50% { opacity: 0.35; transform: scale(1.6); }
    }
    @keyframes stampPop {
      0% { opacity: 0; transform: scale(1.18) rotate(-8deg); }
      100% { opacity: 1; transform: scale(1) rotate(-8deg); }
    }
    @keyframes windFlow {
      0% { stroke-dashoffset: 48; }
      100% { stroke-dashoffset: 0; }
    }
    .new-leg { stroke-dasharray: 620; animation: drawLeg 1.7s cubic-bezier(0.22, 1, 0.36, 1) both; }
    .ship { animation: shipBob 2.2s ease-in-out infinite; }
    .beacon { transform-box: fill-box; transform-origin: center; animation: pulseBeacon 1.6s ease-in-out infinite; }
    .stamp { transform-box: fill-box; transform-origin: center; animation: stampPop 0.7s 0.9s cubic-bezier(0.22, 1, 0.36, 1) both; }
    .wind { stroke-dasharray: 12 12; animation: windFlow 1.4s linear infinite; }
  </style>
  <defs>
    <linearGradient id="parchBgC1" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#f6eedb" />
      <stop offset="100%" stop-color="#e9d8b4" />
    </linearGradient>
    <linearGradient id="seaTintC1" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#dce8ea" />
      <stop offset="100%" stop-color="#c6d9dd" />
    </linearGradient>
  </defs>
  <rect width="1280" height="720" fill="url(#parchBgC1)" />
  <rect x="24" y="24" width="1232" height="672" rx="18" fill="none" stroke="#8b6b43" stroke-width="2.5" />

  <!-- Top Persistent Step Progress Rail -->
  <g transform="translate(56, 46)">
    <rect x="0" y="0" width="248" height="32" rx="16" fill="#7c2d12" />
    <text x="124" y="21" text-anchor="middle" fill="#fef3c7" font-size="13" font-family="monospace" font-weight="700">${badgeText}</text>
    <g transform="translate(278, 8)">
      <circle cx="10" cy="8" r="8" fill="${step1Done ? '#15803d' : leg1Active ? '#b45309' : '#c4b59d'}" />
      <text x="26" y="13" fill="#451a03" font-size="14" font-weight="${leg1Active ? '800' : '600'}">01 里斯本→好望角</text>
      <line x1="162" y1="8" x2="210" y2="8" stroke="${step1Done ? '#15803d' : '#bca98c'}" stroke-width="2.5" />
      <circle cx="222" cy="8" r="8" fill="${step2Done ? '#15803d' : leg2Active ? '#b45309' : '#c4b59d'}" />
      <text x="238" y="13" fill="#451a03" font-size="14" font-weight="${leg2Active ? '800' : '600'}">02 好望角→卡利卡特</text>
      <line x1="388" y1="8" x2="436" y2="8" stroke="${step2Done ? '#15803d' : '#bca98c'}" stroke-width="2.5" />
      <circle cx="448" cy="8" r="8" fill="${leg3Active ? '#15803d' : '#c4b59d'}" />
      <text x="464" y="13" fill="#451a03" font-size="14" font-weight="${leg3Active ? '800' : '600'}">03 返航贸易闭环</text>
    </g>
    <text x="0" y="70" fill="#29150a" font-size="30" font-family="Georgia, serif" font-weight="700">${titleText}</text>
  </g>

  <!-- Persistent Parchment Ocean & Continents Frame -->
  <g transform="translate(56, 134)">
    <rect x="0" y="0" width="1168" height="528" rx="14" fill="url(#seaTintC1)" stroke="#8b6b43" stroke-width="2" />
    <!-- Longitude / Latitude grid -->
    <g stroke="rgba(139,107,67,0.18)" stroke-width="1" stroke-dasharray="6 6">
      <line x1="0" y1="132" x2="1168" y2="132" />
      <line x1="0" y1="264" x2="1168" y2="264" />
      <line x1="0" y1="396" x2="1168" y2="396" />
      <line x1="292" y1="0" x2="292" y2="528" />
      <line x1="584" y1="0" x2="584" y2="528" />
      <line x1="876" y1="0" x2="876" y2="528" />
    </g>

    <!-- Europe / Iberia -->
    <path d="M 110 24 L 365 20 L 420 96 L 348 134 L 258 148 L 178 130 L 146 80 Z" fill="#dfc498" stroke="#7c5c34" stroke-width="2" />
    <text x="235" y="74" fill="#5c3d1e" font-size="16" font-family="Georgia, serif" font-weight="700">EUROPE</text>

    <!-- Africa -->
    <path d="M 230 176 L 448 168 L 570 232 L 600 326 L 542 428 L 496 462 L 434 440 L 382 332 L 265 288 L 210 226 Z" fill="#e6cfa4" stroke="#7c5c34" stroke-width="2" />
    <text x="392" y="290" fill="#5c3d1e" font-size="18" font-family="Georgia, serif" font-weight="700">AFRICA</text>

    <!-- Arabian Peninsula & India -->
    <path d="M 596 116 L 758 106 L 786 218 L 690 250 L 620 206 Z" fill="#e2c89c" stroke="#7c5c34" stroke-width="2" />
    <path d="M 796 108 L 1042 96 L 1062 212 L 948 310 L 896 340 L 848 278 L 818 190 Z" fill="#dfc498" stroke="#7c5c34" stroke-width="2" />
    <text x="908" y="206" fill="#5c3d1e" font-size="18" font-family="Georgia, serif" font-weight="700">INDIA</text>

    <!-- Compass Rose -->
    <g transform="translate(1068, 434)">
      <circle cx="0" cy="0" r="46" fill="rgba(246,238,219,0.85)" stroke="#8b6b43" stroke-width="1.8" />
      <polygon points="0,-36 8,-8 36,0 8,8 0,36 -8,8 -36,0 -8,-8" fill="#8b6b43" opacity="0.82" />
      <text x="0" y="-40" text-anchor="middle" fill="#451a03" font-size="12" font-weight="700">N</text>
    </g>

    <!-- Leg 1: Lisbon (224,118) -> Cape of Good Hope (514,414) -->
    <path class="${leg1Active ? 'new-leg' : ''}" d="M 224 118 C 122 224, 184 378, 514 414" fill="none" stroke="${step1Done ? '#9a3412' : '#dc2626'}" stroke-width="${leg1Active ? '5.5' : '4'}" stroke-linecap="round" stroke-dasharray="${step1Done ? 'none' : 'none'}" />
    ${
      step1Done
        ? '<text x="150" y="344" fill="#9a3412" font-size="14" font-family="monospace" font-weight="700">✓ LEG 1: 11,200 km</text>'
        : '<text x="150" y="344" fill="#b91c1c" font-size="15" font-family="monospace" font-weight="700">LEG 1 · 南大西洋探险</text>'
    }

    <!-- Leg 2: Cape (514,414) -> Calicut (874,278) -->
    ${
      act >= 2
        ? `<path class="${leg2Active ? 'new-leg' : ''}" d="M 514 414 C 668 418, 728 312, 874 278" fill="none" stroke="${step2Done ? '#9a3412' : '#d97706'}" stroke-width="${leg2Active ? '5.5' : '4'}" stroke-linecap="round" />
           <path class="wind" d="M 624 342 Q 704 316 776 286" fill="none" stroke="#0369a1" stroke-width="2.5" />
           <text x="652" y="396" fill="${step2Done ? '#9a3412' : '#b45309'}" font-size="14" font-family="monospace" font-weight="700">${step2Done ? '✓ LEG 2: 印度洋季风' : 'LEG 2 · 西南季风顺航'}</text>`
        : '<path d="M 514 414 C 668 418, 728 312, 874 278" fill="none" stroke="rgba(139,107,67,0.32)" stroke-width="2.5" stroke-dasharray="7 7" />'
    }

    <!-- Leg 3: Return Loop Calicut (874,278) -> Lisbon (224,118) -->
    ${
      act === 3
        ? `<path class="new-leg" d="M 874 278 C 760 472, 420 510, 260 432 C 110 356, 74 190, 224 118" fill="none" stroke="#15803d" stroke-width="5.5" stroke-linecap="round" />
           <text x="274" y="486" fill="#166534" font-size="15" font-family="monospace" font-weight="700">LEG 3 · 满载胡椒/肉桂返航 (+60× 利润)</text>`
        : ''
    }

    <!-- Port Markers (persistent coordinates) -->
    <g>
      <circle cx="224" cy="118" r="9" fill="#7c2d12" stroke="#fef3c7" stroke-width="2.5" />
      <text x="150" y="106" fill="#451a03" font-size="16" font-weight="800">里斯本</text>

      <circle cx="514" cy="414" r="9" fill="${act >= 1 ? '#b45309' : '#94a3b8'}" stroke="#fef3c7" stroke-width="2.5" />
      ${leg1Active ? '<circle class="beacon" cx="514" cy="414" r="18" fill="none" stroke="#dc2626" stroke-width="2.5" />' : ''}
      <text x="530" y="438" fill="#451a03" font-size="16" font-weight="800">好望角</text>

      <circle cx="874" cy="278" r="9" fill="${act >= 2 ? '#15803d' : '#94a3b8'}" stroke="#fef3c7" stroke-width="2.5" />
      ${leg2Active ? '<circle class="beacon" cx="874" cy="278" r="18" fill="none" stroke="#d97706" stroke-width="2.5" />' : ''}
      <text x="892" y="284" fill="#451a03" font-size="16" font-weight="800">卡利卡特</text>
    </g>

    <!-- Persistent Bottom-Left Voyage Telemetry Card -->
    <g transform="translate(26, 26)">
      <rect x="0" y="0" width="246" height="84" rx="12" fill="rgba(246,238,219,0.94)" stroke="#8b6b43" stroke-width="1.5" />
      <text x="16" y="26" fill="#7c2d12" font-size="12" font-family="monospace" font-weight="700">VOYAGE LOG · 达·伽马船队</text>
      <text x="16" y="52" fill="#29150a" font-size="22" font-family="monospace" font-weight="800">${act === 1 ? '11,200 km' : act === 2 ? '19,800 km' : '38,400 km'}</text>
      <text x="16" y="72" fill="#5c3d1e" font-size="13">${act === 1 ? '状态：绕过暴风角，进入印度洋门户' : act === 2 ? '状态：完成欧亚直航香料贸易对接' : '状态：全球海洋贸易闭环正式确立'}</text>
    </g>

    <!-- Trade Stamp on Act 3 -->
    ${
      act === 3
        ? `<g class="stamp" transform="translate(790, 34)">
             <rect x="0" y="0" width="332" height="88" rx="12" fill="rgba(21,128,61,0.14)" stroke="#15803d" stroke-width="3.5" />
             <text x="166" y="38" text-anchor="middle" fill="#166534" font-size="24" font-family="Georgia, serif" font-weight="800">SPICE ROUTE OPENED</text>
             <text x="166" y="66" text-anchor="middle" fill="#166534" font-size="15" font-family="monospace" font-weight="700">1499 · 里斯本港验收通关</text>
           </g>`
        : ''
    }
  </g>

  <!-- Persistent Caravel Ship advancing along exact map coordinates -->
  <g class="ship" transform="translate(${shipX}, ${shipY})">
    <path d="M -22 6 L 22 6 L 14 18 L -16 18 Z" fill="#7c2d12" stroke="#fef3c7" stroke-width="1.5" />
    <line x1="0" y1="6" x2="0" y2="-24" stroke="#451a03" stroke-width="2.5" />
    <path d="M 0 -22 Q 20 -10 2 2 Z" fill="#fffbeb" stroke="#7c2d12" stroke-width="1.5" />
    <path d="M 0 -18 Q -15 -8 -2 2 Z" fill="#fef3c7" stroke="#7c2d12" stroke-width="1.5" />
    <circle cx="0" cy="-24" r="3" fill="#dc2626" />
  </g>
</svg>`;
}

function renderPrintingHistoryStage(act: 1 | 2 | 3): string {
  const barWidth = act === 1 ? 64 : act === 2 ? 320 : 816;
  const barLabel =
    act === 1
      ? '1440 · 全欧手抄本仅 ~3 万册'
      : act === 2
        ? '1455 · 活字印刷突破 ~100 万册'
        : '1500 · 文艺复兴爆发 2,000 万册';

  const stageTitle =
    act === 1
      ? '印刷术革命：中世纪手抄本的知识垄断'
      : act === 2
        ? '承接上幕：古腾堡活字铸造与螺旋压印提速 30×'
        : '知识大爆炸：欧洲 250 座城市普及印刷，点燃文艺复兴';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes barGrow {
      0% { transform: scaleX(0.35); }
      100% { transform: scaleX(1); }
    }
    @keyframes pressDown {
      0%, 100% { transform: translateY(0); }
      45% { transform: translateY(22px); }
    }
    @keyframes pulseGold {
      0%, 100% { opacity: 0.65; }
      50% { opacity: 1; }
    }
    @keyframes beamSpread {
      0% { stroke-dashoffset: 320; }
      100% { stroke-dashoffset: 0; }
    }
    .vol-bar { transform-box: fill-box; transform-origin: left center; animation: barGrow 1.1s cubic-bezier(0.22, 1, 0.36, 1) both; }
    .press-head { animation: pressDown 2.1s ease-in-out infinite; }
    .glow-gold { animation: pulseGold 1.8s ease-in-out infinite; }
    .spread-ray { stroke-dasharray: 320; animation: beamSpread 1.3s ease-out both; }
  </style>
  <rect width="1280" height="720" fill="#171411" />
  <rect x="26" y="26" width="1228" height="668" rx="18" fill="none" stroke="rgba(217,119,6,0.34)" stroke-width="2" />

  <!-- Top Step Progress Rail -->
  <g transform="translate(60, 48)">
    <rect x="0" y="0" width="234" height="32" rx="16" fill="rgba(217,119,6,0.22)" stroke="#f59e0b" stroke-width="1.5" />
    <text x="117" y="21" text-anchor="middle" fill="#fde68a" font-size="13" font-family="monospace" font-weight="700">ACT 0${act} / 03 · PRINTING</text>
    <g transform="translate(264, 8)">
      <circle cx="10" cy="8" r="8" fill="${act > 1 ? '#10b981' : '#f59e0b'}" />
      <text x="26" y="13" fill="#fef3c7" font-size="14" font-weight="${act === 1 ? '800' : '500'}">1440 手抄本瓶颈</text>
      <line x1="158" y1="8" x2="210" y2="8" stroke="${act > 1 ? '#10b981' : '#57534e'}" stroke-width="2.5" />
      <circle cx="222" cy="8" r="8" fill="${act > 2 ? '#10b981' : act === 2 ? '#f59e0b' : '#57534e'}" />
      <text x="238" y="13" fill="#fef3c7" font-size="14" font-weight="${act === 2 ? '800' : '500'}">1455 古腾堡压印机</text>
      <line x1="386" y1="8" x2="438" y2="8" stroke="${act > 2 ? '#10b981' : '#57534e'}" stroke-width="2.5" />
      <circle cx="450" cy="8" r="8" fill="${act === 3 ? '#f59e0b' : '#57534e'}" />
      <text x="466" y="13" fill="#fef3c7" font-size="14" font-weight="${act === 3 ? '800' : '500'}">1500 文艺复兴爆发</text>
    </g>
    <text x="0" y="72" fill="#fafaf9" font-size="30" font-family="Georgia, serif" font-weight="700">${stageTitle}</text>
  </g>

  <!-- Persistent 3-Stage Workshop Pipeline (same coordinates across all 3 acts) -->
  <g transform="translate(60, 146)">
    <!-- Panel 1: 1440 Scriptorium -->
    <rect x="0" y="0" width="356" height="366" rx="16" fill="${act === 1 ? '#261e16' : '#1e1915'}" stroke="${act === 1 ? '#f59e0b' : '#44403c'}" stroke-width="${act === 1 ? '2.5' : '1.5'}" opacity="${act === 1 ? '1' : '0.68'}" />
    <text x="24" y="38" fill="${act === 1 ? '#fbbf24' : '#a8a29e'}" font-size="14" font-family="monospace" font-weight="700">01 · 1440 SCRIPTORIUM</text>
    <text x="24" y="68" fill="#f5f5f4" font-size="22" font-weight="700">修道院手工抄写</text>
    <!-- Parchment desk illustration -->
    <rect x="44" y="96" width="268" height="164" rx="10" fill="#2c241b" stroke="#78716c" stroke-width="1.5" />
    <rect x="74" y="114" width="208" height="128" rx="6" fill="#f5e6c8" />
    <g stroke="#7c5c34" stroke-width="3" stroke-linecap="round">
      <line x1="94" y1="142" x2="254" y2="142" />
      <line x1="94" y1="164" x2="236" y2="164" />
      <line x1="94" y1="186" x2="248" y2="186" />
      <line x1="94" y1="208" x2="184" y2="208" />
    </g>
    <text x="24" y="302" fill="#d6d3d1" font-size="15">单本耗时：6 ~ 12 个月</text>
    <text x="24" y="332" fill="${act === 1 ? '#f87171' : '#10b981'}" font-size="15" font-weight="700">${act === 1 ? '瓶颈：成本相当于一套庄园' : '✓ 已被机械排版替代'}</text>

    <!-- Connector 1->2 -->
    <path d="M 356 183 L 402 183" stroke="${act >= 2 ? '#f59e0b' : '#44403c'}" stroke-width="4" stroke-linecap="round" />

    <!-- Panel 2: 1455 Gutenberg Press -->
    <rect x="402" y="0" width="356" height="366" rx="16" fill="${act === 2 ? '#292014' : '#1e1915'}" stroke="${act === 2 ? '#f59e0b' : act > 2 ? '#10b981' : '#44403c'}" stroke-width="${act === 2 ? '2.5' : '1.5'}" opacity="${act >= 2 ? '1' : '0.38'}" />
    <text x="426" y="38" fill="${act >= 2 ? '#fbbf24' : '#78716c'}" font-size="14" font-family="monospace" font-weight="700">02 · 1455 GUTENBERG PRESS</text>
    <text x="426" y="68" fill="#f5f5f4" font-size="22" font-weight="700">铅合金活字 + 螺旋压印</text>
    <!-- Press Frame -->
    <rect x="448" y="96" width="264" height="164" rx="10" fill="#231c15" stroke="#78716c" stroke-width="1.5" />
    <rect x="488" y="108" width="16" height="140" fill="#92400e" />
    <rect x="656" y="108" width="16" height="140" fill="#92400e" />
    <rect x="488" y="108" width="184" height="18" fill="#b45309" />
    <g class="${act === 2 ? 'press-head' : ''}">
      <rect x="572" y="126" width="16" height="44" fill="#d6d3d1" />
      <rect x="524" y="168" width="112" height="22" rx="4" fill="#f59e0b" />
    </g>
    <rect x="514" y="218" width="132" height="18" rx="3" fill="#fef3c7" />
    <text x="426" y="302" fill="#d6d3d1" font-size="15">日产印张：~3,600 页 / 天</text>
    <text x="426" y="332" fill="${act === 2 ? '#fbbf24' : act === 3 ? '#10b981' : '#78716c'}" font-size="15" font-weight="700">${act === 1 ? '待发明：金属活字铸模' : act === 2 ? '突破：复制效率飙升 30 倍' : '✓ 已向全欧扩散 250 城'}</text>

    <!-- Connector 2->3 -->
    <path d="M 758 183 L 804 183" stroke="${act === 3 ? '#f59e0b' : '#44403c'}" stroke-width="4" stroke-linecap="round" />

    <!-- Panel 3: 1500 European Diffusion -->
    <rect x="804" y="0" width="356" height="366" rx="16" fill="${act === 3 ? '#292014' : '#1e1915'}" stroke="${act === 3 ? '#f59e0b' : '#44403c'}" stroke-width="${act === 3 ? '2.5' : '1.5'}" opacity="${act === 3 ? '1' : '0.35'}" />
    <text x="828" y="38" fill="${act === 3 ? '#fbbf24' : '#78716c'}" font-size="14" font-family="monospace" font-weight="700">03 · 1500 RENAISSANCE</text>
    <text x="828" y="68" fill="#f5f5f4" font-size="22" font-weight="700">欧洲知识网络爆发</text>
    <rect x="844" y="96" width="276" height="164" rx="10" fill="#231c15" stroke="#78716c" stroke-width="1.5" />
    <!-- Hub & spoke diffusion network -->
    <g>
      <circle cx="982" cy="178" r="14" fill="${act === 3 ? '#f59e0b' : '#57534e'}" class="${act === 3 ? 'glow-gold' : ''}" />
      <text x="982" y="208" text-anchor="middle" fill="#fde68a" font-size="12" font-family="monospace">MAINZ</text>
      ${
        act === 3
          ? `<g stroke="#fbbf24" stroke-width="2.2">
               <line class="spread-ray" x1="982" y1="178" x2="892" y2="136" />
               <line class="spread-ray" x1="982" y1="178" x2="1072" y2="136" />
               <line class="spread-ray" x1="982" y1="178" x2="898" y2="228" />
               <line class="spread-ray" x1="982" y1="178" x2="1068" y2="226" />
             </g>
             <circle cx="892" cy="136" r="8" fill="#10b981" />
             <circle cx="1072" cy="136" r="8" fill="#10b981" />
             <circle cx="898" cy="228" r="8" fill="#10b981" />
             <circle cx="1068" cy="226" r="8" fill="#10b981" />
             <text x="892" y="122" text-anchor="middle" fill="#d6d3d1" font-size="11">巴黎</text>
             <text x="1072" y="122" text-anchor="middle" fill="#d6d3d1" font-size="11">威尼斯</text>
             <text x="898" y="248" text-anchor="middle" fill="#d6d3d1" font-size="11">伦敦</text>
             <text x="1068" y="248" text-anchor="middle" fill="#d6d3d1" font-size="11">罗马</text>`
          : '<text x="982" y="140" text-anchor="middle" fill="#78716c" font-size="13">尚未扩散</text>'
      }
    </g>
    <text x="828" y="302" fill="#d6d3d1" font-size="15">书价跌幅：下降 80%+</text>
    <text x="828" y="332" fill="${act === 3 ? '#10b981' : '#78716c'}" font-size="15" font-weight="700">${act === 3 ? '✓ 科学革命与启蒙时代开启' : '待触发：跨城印刷工坊网络'}</text>
  </g>

  <!-- Persistent Bottom European Book Volume Meter (same bar growing Act 1 -> 2 -> 3) -->
  <g transform="translate(60, 540)">
    <rect x="0" y="0" width="1160" height="122" rx="14" fill="#211b15" stroke="rgba(245,158,11,0.38)" stroke-width="1.5" />
    <text x="26" y="34" fill="#fbbf24" font-size="14" font-family="monospace" font-weight="700">CUMULATIVE EUROPEAN BOOK VOLUME (1440 → 1500)</text>
    <text x="1134" y="34" text-anchor="end" fill="#fef3c7" font-size="16" font-weight="700">${barLabel}</text>
    <rect x="26" y="54" width="1108" height="32" rx="16" fill="#2e261f" />
    <rect class="vol-bar" x="26" y="54" width="${barWidth}" height="32" rx="16" fill="${act === 1 ? '#b45309' : act === 2 ? '#f59e0b' : '#10b981'}" />
    <text x="26" y="108" fill="#a8a29e" font-size="13" font-family="monospace">1440: 30,000 册</text>
    <text x="360" y="108" fill="#a8a29e" font-size="13" font-family="monospace">1455: 1,000,000 册</text>
    <text x="1134" y="108" text-anchor="end" fill="#6ee7b7" font-size="13" font-family="monospace">1500: 20,000,000 册 (667× 增长)</text>
  </g>
</svg>`;
}

function renderQuantumSuperpositionStage(act: 1 | 2 | 3): string {
  const titleText =
    act === 1
      ? '量子叠加：Hadamard 门将 |0⟩ 制备为叠加态'
      : act === 2
        ? '承接上幕：双路径概率波在干涉腔中相干叠加'
        : '测量瞬间：波函数坍缩为唯一确定本征态 |1⟩';

  const ketStatus =
    act === 1
      ? '|ψ⟩ = 0.707|0⟩ + 0.707|1⟩'
      : act === 2
        ? 'P(|0⟩)=50% · P(|1⟩)=50% (相干干涉)'
        : 'MEASURED ⇒ |1⟩ (100% 坍缩锁定)';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes spinOrbit {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
    @keyframes waveShift {
      0% { stroke-dashoffset: 64; }
      100% { stroke-dashoffset: 0; }
    }
    @keyframes spikeRise {
      0% { transform: scaleY(0.15); }
      100% { transform: scaleY(1); }
    }
    @keyframes laserPulse {
      0%, 100% { opacity: 0.45; }
      50% { opacity: 1; }
    }
    .bloch-ring { transform-box: fill-box; transform-origin: center; animation: spinOrbit 9s linear infinite; }
    .q-wave { stroke-dasharray: 16 16; animation: waveShift 1.3s linear infinite; }
    .spike { transform-box: fill-box; transform-origin: bottom center; animation: spikeRise 0.85s cubic-bezier(0.22, 1, 0.36, 1) both; }
    .laser { animation: laserPulse 1.1s ease-in-out infinite; }
  </style>
  <rect width="1280" height="720" fill="#090d1a" />

  <!-- Top Step Progress Rail -->
  <g transform="translate(56, 44)">
    <rect x="0" y="0" width="236" height="32" rx="16" fill="rgba(56,189,248,0.16)" stroke="#38bdf8" stroke-width="1.5" />
    <text x="118" y="21" text-anchor="middle" fill="#7dd3fc" font-size="13" font-family="monospace" font-weight="700">STAGE 0${act} / 03 · QUBIT</text>
    <g transform="translate(264, 8)">
      <circle cx="10" cy="8" r="8" fill="${act > 1 ? '#10b981' : '#38bdf8'}" />
      <text x="26" y="13" fill="#e2e8f0" font-size="14" font-weight="${act === 1 ? '800' : '500'}">01 叠加态制备</text>
      <line x1="138" y1="8" x2="196" y2="8" stroke="${act > 1 ? '#10b981' : '#334155'}" stroke-width="2.5" />
      <circle cx="208" cy="8" r="8" fill="${act > 2 ? '#10b981' : act === 2 ? '#a855f7' : '#334155'}" />
      <text x="224" y="13" fill="#e2e8f0" font-size="14" font-weight="${act === 2 ? '800' : '500'}">02 概率波干涉</text>
      <line x1="338" y1="8" x2="396" y2="8" stroke="${act > 2 ? '#10b981' : '#334155'}" stroke-width="2.5" />
      <circle cx="408" cy="8" r="8" fill="${act === 3 ? '#f43f5e' : '#334155'}" />
      <text x="424" y="13" fill="#e2e8f0" font-size="14" font-weight="${act === 3 ? '800' : '500'}">03 观测坍缩</text>
    </g>
    <text x="0" y="72" fill="#f8fafc" font-size="30" font-weight="700">${titleText}</text>
  </g>

  <!-- Left Persistent Bloch Sphere (exact same position & axes across all 3 acts) -->
  <g transform="translate(56, 146)">
    <rect x="0" y="0" width="430" height="516" rx="18" fill="#10172a" stroke="#1e293b" stroke-width="2" />
    <text x="28" y="38" fill="#94a3b8" font-size="14" font-family="monospace">BLOCH SPHERE · QUBIT #0</text>
    <g transform="translate(215, 250)">
      <circle cx="0" cy="0" r="144" fill="rgba(56,189,248,0.06)" stroke="#38bdf8" stroke-width="2" />
      <ellipse cx="0" cy="0" rx="144" ry="44" fill="none" stroke="rgba(148,163,184,0.4)" stroke-width="1.5" stroke-dasharray="6 6" />
      <line x1="0" y1="-166" x2="0" y2="166" stroke="#64748b" stroke-width="1.5" />
      <text x="0" y="-174" text-anchor="middle" fill="#38bdf8" font-size="18" font-family="monospace" font-weight="700">|0⟩</text>
      <text x="0" y="192" text-anchor="middle" fill="#f43f5e" font-size="18" font-family="monospace" font-weight="700">|1⟩</text>
      ${
        act < 3
          ? `<g class="bloch-ring"><circle cx="144" cy="0" r="9" fill="#a855f7" /></g>
             <line x1="0" y1="0" x2="${act === 1 ? '106' : '128'}" y2="${act === 1 ? '-74' : '0'}" stroke="#a855f7" stroke-width="5" stroke-linecap="round" />
             <circle cx="${act === 1 ? '106' : '128'}" cy="${act === 1 ? '-74' : '0'}" r="10" fill="#c084fc" />`
          : `<line x1="0" y1="0" x2="0" y2="144" stroke="#f43f5e" stroke-width="6" stroke-linecap="round" />
             <circle cx="0" cy="144" r="12" fill="#f43f5e" stroke="#fecdd3" stroke-width="3" />`
      }
    </g>
    <rect x="28" y="446" width="374" height="44" rx="10" fill="#172036" stroke="${act === 3 ? '#f43f5e' : '#38bdf8'}" stroke-width="1.5" />
    <text x="215" y="474" text-anchor="middle" fill="#f8fafc" font-size="15" font-family="monospace" font-weight="700">${ketStatus}</text>
  </g>

  <!-- Right Persistent Interference / Measurement Chamber -->
  <g transform="translate(514, 146)">
    <rect x="0" y="0" width="710" height="516" rx="18" fill="#10172a" stroke="#1e293b" stroke-width="2" />
    <text x="28" y="38" fill="#94a3b8" font-size="14" font-family="monospace">${act === 1 ? 'HADAMARD GATE CIRCUIT' : act === 2 ? 'INTERFERENCE WAVE CHAMBER' : 'DETECTOR COLLAPSE SPECTRUM'}</text>

    <!-- Persistent Probability Bars at bottom of Right Chamber -->
    <g transform="translate(28, 354)">
      <rect x="0" y="0" width="654" height="136" rx="14" fill="#0b1120" stroke="#1e293b" stroke-width="1.5" />
      <text x="22" y="30" fill="#94a3b8" font-size="13" font-family="monospace">REAL-TIME EIGENSTATE PROBABILITY</text>
      <text x="22" y="68" fill="#7dd3fc" font-size="16" font-family="monospace" font-weight="700">P(|0⟩) = ${act === 3 ? '0.0%' : '50.0%'}</text>
      <rect x="176" y="52" width="448" height="20" rx="10" fill="#1e293b" />
      <rect x="176" y="52" width="${act === 3 ? 6 : 224}" height="20" rx="10" fill="#38bdf8" />
      <text x="22" y="108" fill="#fda4af" font-size="16" font-family="monospace" font-weight="700">P(|1⟩) = ${act === 3 ? '100%' : '50.0%'}</text>
      <rect x="176" y="92" width="448" height="20" rx="10" fill="#1e293b" />
      <rect x="176" y="92" width="${act === 3 ? 448 : 224}" height="20" rx="10" fill="#f43f5e" />
    </g>

    <!-- Main Dynamic Chamber Area -->
    ${
      act === 1
        ? `<g transform="translate(46, 128)">
             <line x1="0" y1="84" x2="616" y2="84" stroke="#38bdf8" stroke-width="4" />
             <rect x="26" y="44" width="112" height="80" rx="12" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />
             <text x="82" y="92" text-anchor="middle" fill="#f8fafc" font-size="28" font-family="monospace" font-weight="800">|0⟩</text>
             <rect x="236" y="32" width="140" height="104" rx="16" fill="rgba(168,85,247,0.22)" stroke="#a855f7" stroke-width="3" />
             <text x="306" y="94" text-anchor="middle" fill="#e9d5ff" font-size="42" font-family="monospace" font-weight="800">H</text>
             <rect x="462" y="44" width="144" height="80" rx="12" fill="rgba(56,189,248,0.16)" stroke="#22d3ee" stroke-width="2" />
             <text x="534" y="92" text-anchor="middle" fill="#67e8f9" font-size="24" font-family="monospace" font-weight="800">|+⟩ 叠加</text>
           </g>`
        : act === 2
          ? `<g transform="translate(36, 92)">
               <path class="q-wave" d="M 10 110 Q 86 20 162 110 T 314 110 T 466 110 T 618 110" fill="none" stroke="#38bdf8" stroke-width="5" />
               <path class="q-wave" d="M 10 110 Q 86 200 162 110 T 314 110 T 466 110 T 618 110" fill="none" stroke="#f43f5e" stroke-width="5" />
               <path d="M 10 110 C 160 36, 320 184, 618 110" fill="none" stroke="#c084fc" stroke-width="3" opacity="0.85" />
               <text x="318" y="34" text-anchor="middle" fill="#e9d5ff" font-size="18" font-weight="700">双路径相位同时存在 · 尚未观测</text>
             </g>`
          : `<g transform="translate(36, 76)">
               <line class="laser" x1="320" y1="0" x2="320" y2="230" stroke="#fbbf24" stroke-width="4" stroke-dasharray="10 6" />
               <rect x="218" y="6" width="204" height="36" rx="18" fill="rgba(251,191,36,0.18)" stroke="#fbbf24" stroke-width="1.5" />
               <text x="320" y="29" text-anchor="middle" fill="#fde68a" font-size="14" font-family="monospace" font-weight="700">OBSERVE · 激光探测</text>
               <line x1="24" y1="226" x2="614" y2="226" stroke="#475569" stroke-width="2" />
               <rect class="spike" x="284" y="64" width="72" height="162" rx="10" fill="#f43f5e" />
               <text x="320" y="156" text-anchor="middle" fill="#ffffff" font-size="22" font-family="monospace" font-weight="800">|1⟩</text>
               <text x="518" y="138" text-anchor="middle" fill="#fda4af" font-size="17" font-weight="700">波函数瞬间坍缩</text>
               <text x="518" y="168" text-anchor="middle" fill="#94a3b8" font-size="14">概率分布收敛为单一确定值</text>
             </g>`
    }
  </g>
</svg>`;
}

function renderEvBatteryStoryStage(act: 1 | 2 | 3): string {
  const titleText =
    act === 1
      ? '拐点确立：锂电包成本跌破 $115/kWh 油电同价线'
      : act === 2
        ? '承接上幕：平价红利推动全球新能源渗透率加速赛跑'
        : '2030 终局：62% 渗透率带动年减排 7.8 亿吨 CO₂';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes drawCurve {
      0% { stroke-dashoffset: 960; }
      100% { stroke-dashoffset: 0; }
    }
    @keyframes barGrowX {
      0% { transform: scaleX(0.1); }
      100% { transform: scaleX(1); }
    }
    @keyframes barGrowY {
      0% { transform: scaleY(0.1); }
      100% { transform: scaleY(1); }
    }
    .curve { stroke-dasharray: 960; animation: drawCurve 1.5s cubic-bezier(0.22, 1, 0.36, 1) both; }
    .hbar { transform-box: fill-box; transform-origin: left center; animation: barGrowX 1.1s cubic-bezier(0.22, 1, 0.36, 1) both; }
    .vbar { transform-box: fill-box; transform-origin: bottom center; animation: barGrowY 1.1s cubic-bezier(0.22, 1, 0.36, 1) both; }
  </style>
  <rect width="1280" height="720" fill="#0c1220" />

  <!-- Top Step Progress Rail -->
  <g transform="translate(56, 40)">
    <rect x="0" y="0" width="234" height="30" rx="15" fill="rgba(16,185,129,0.18)" stroke="#10b981" stroke-width="1.5" />
    <text x="117" y="20" text-anchor="middle" fill="#6ee7b7" font-size="13" font-family="monospace" font-weight="700">DATA STORY · 0${act}/03</text>
    <text x="0" y="66" fill="#f8fafc" font-size="29" font-weight="700">${titleText}</text>
  </g>

  <!-- Persistent 3-KPI Causal Header (same 3 cards across all 3 acts, highlighting current causal link) -->
  <g transform="translate(56, 126)">
    <rect x="0" y="0" width="368" height="96" rx="14" fill="${act === 1 ? '#132a24' : '#131c2e'}" stroke="${act === 1 ? '#10b981' : '#334155'}" stroke-width="${act === 1 ? '2.5' : '1.5'}" />
    <text x="22" y="30" fill="#94a3b8" font-size="13" font-family="monospace">01 · BATTERY COST (CAUSE)</text>
    <text x="22" y="72" fill="#34d399" font-size="34" font-family="monospace" font-weight="800">$115/kWh</text>
    <text x="228" y="70" fill="#cbd5e1" font-size="14">较 2015 年 -70%</text>

    <path d="M 368 48 L 400 48" stroke="${act >= 2 ? '#10b981' : '#475569'}" stroke-width="3.5" />

    <rect x="400" y="0" width="368" height="96" rx="14" fill="${act === 2 ? '#13243b' : '#131c2e'}" stroke="${act === 2 ? '#38bdf8' : act > 2 ? '#10b981' : '#334155'}" stroke-width="${act === 2 ? '2.5' : '1.5'}" opacity="${act >= 2 ? '1' : '0.45'}" />
    <text x="422" y="30" fill="#94a3b8" font-size="13" font-family="monospace">02 · ADOPTION RATE (EFFECT)</text>
    <text x="422" y="72" fill="#38bdf8" font-size="34" font-family="monospace" font-weight="800">CN 48%</text>
    <text x="582" y="70" fill="#cbd5e1" font-size="14">EU 24% · US 12%</text>

    <path d="M 768 48 L 800 48" stroke="${act === 3 ? '#10b981' : '#475569'}" stroke-width="3.5" />

    <rect x="800" y="0" width="368" height="96" rx="14" fill="${act === 3 ? '#132a24' : '#131c2e'}" stroke="${act === 3 ? '#10b981' : '#334155'}" stroke-width="${act === 3 ? '2.5' : '1.5'}" opacity="${act === 3 ? '1' : '0.45'}" />
    <text x="822" y="30" fill="#94a3b8" font-size="13" font-family="monospace">03 · 2030 IMPACT (OUTCOME)</text>
    <text x="822" y="72" fill="#fbbf24" font-size="34" font-family="monospace" font-weight="800">7.8 亿吨</text>
    <text x="984" y="70" fill="#cbd5e1" font-size="14">年减少 CO₂ 排放</text>
  </g>

  <!-- Main Persistent Chart Stage -->
  <g transform="translate(56, 244)">
    <rect x="0" y="0" width="1168" height="422" rx="18" fill="#111827" stroke="#1f2937" stroke-width="2" />
    ${
      act === 1
        ? `<text x="36" y="42" fill="#94a3b8" font-size="15" font-family="monospace">LITHIUM-ION BATTERY PACK PRICE ($/kWh · 2015–2025)</text>
           <g stroke="rgba(148,163,184,0.14)" stroke-width="1">
             <line x1="76" y1="90" x2="1110" y2="90" />
             <line x1="76" y1="180" x2="1110" y2="180" />
             <line x1="76" y1="270" x2="1110" y2="270" />
             <line x1="76" y1="350" x2="1110" y2="350" stroke="#475569" stroke-width="2" />
           </g>
           <line x1="76" y1="278" x2="1110" y2="278" stroke="#f59e0b" stroke-width="2" stroke-dasharray="10 8" />
           <text x="1102" y="266" text-anchor="end" fill="#fbbf24" font-size="15" font-weight="700">油电同价阈值 $120/kWh</text>
           <path class="curve" d="M 110 102 C 300 132, 480 202, 710 248 C 860 276, 980 296, 1068 308" fill="none" stroke="#10b981" stroke-width="6" stroke-linecap="round" />
           <circle cx="110" cy="102" r="8" fill="#94a3b8" />
           <text x="110" y="84" text-anchor="middle" fill="#cbd5e1" font-size="15" font-family="monospace">$384 (2015)</text>
           <circle cx="1068" cy="308" r="11" fill="#10b981" stroke="#a7f3d0" stroke-width="3" />
           <text x="1030" y="336" text-anchor="middle" fill="#6ee7b7" font-size="17" font-family="monospace" font-weight="800">$115 (2025)</text>`
        : act === 2
          ? `<text x="36" y="42" fill="#94a3b8" font-size="15" font-family="monospace">EV NEW-CAR PENETRATION BY REGION (DRIVEN BY $115/kWh PARITY)</text>
             <g transform="translate(48, 86)">
               <text x="0" y="36" fill="#f8fafc" font-size="22" font-weight="700">中国 China</text>
               <rect x="210" y="10" width="760" height="38" rx="10" fill="#1e293b" />
               <rect class="hbar" x="210" y="10" width="684" height="38" rx="10" fill="#10b981" />
               <text x="994" y="38" fill="#6ee7b7" font-size="26" font-family="monospace" font-weight="800">48%</text>

               <text x="0" y="128" fill="#f8fafc" font-size="22" font-weight="700">欧洲 Europe</text>
               <rect x="210" y="102" width="760" height="38" rx="10" fill="#1e293b" />
               <rect class="hbar" x="210" y="102" width="380" height="38" rx="10" fill="#38bdf8" />
               <text x="994" y="130" fill="#7dd3fc" font-size="26" font-family="monospace" font-weight="800">24%</text>

               <text x="0" y="220" fill="#f8fafc" font-size="22" font-weight="700">美国 USA</text>
               <rect x="210" y="194" width="760" height="38" rx="10" fill="#1e293b" />
               <rect class="hbar" x="210" y="194" width="204" height="38" rx="10" fill="#f59e0b" />
               <text x="994" y="222" fill="#fde68a" font-size="26" font-family="monospace" font-weight="800">12%</text>
             </g>
             <text x="48" y="384" fill="#94a3b8" font-size="16">结论：一旦电池跌破 $120/kWh，购车平价直接触发大众市场 S 型曲线爆发。</text>`
          : `<text x="36" y="42" fill="#94a3b8" font-size="15" font-family="monospace">GLOBAL EV SHARE PROJECTION (2024 → 2030) &amp; CARBON REDUCTION</text>
             <g transform="translate(80, 74)">
               <line x1="0" y1="274" x2="620" y2="274" stroke="#475569" stroke-width="2" />
               <rect class="vbar" x="40" y="182" width="84" height="92" rx="10" fill="#38bdf8" opacity="0.78" />
               <text x="82" y="168" text-anchor="middle" fill="#cbd5e1" font-size="16" font-family="monospace">22%</text>
               <text x="82" y="302" text-anchor="middle" fill="#94a3b8" font-size="15" font-family="monospace">2024</text>

               <rect class="vbar" x="200" y="128" width="84" height="146" rx="10" fill="#38bdf8" />
               <text x="242" y="114" text-anchor="middle" fill="#e2e8f0" font-size="16" font-family="monospace">36%</text>
               <text x="242" y="302" text-anchor="middle" fill="#94a3b8" font-size="15" font-family="monospace">2026</text>

               <rect class="vbar" x="360" y="76" width="84" height="198" rx="10" fill="#10b981" opacity="0.9" />
               <text x="402" y="62" text-anchor="middle" fill="#a7f3d0" font-size="16" font-family="monospace">49%</text>
               <text x="402" y="302" text-anchor="middle" fill="#94a3b8" font-size="15" font-family="monospace">2028</text>

               <rect class="vbar" x="520" y="24" width="84" height="250" rx="10" fill="#10b981" />
               <text x="562" y="12" text-anchor="middle" fill="#6ee7b7" font-size="18" font-family="monospace" font-weight="800">62%</text>
               <text x="562" y="302" text-anchor="middle" fill="#6ee7b7" font-size="15" font-family="monospace" font-weight="700">2030E</text>
             </g>
             <g transform="translate(764, 96)">
               <rect x="0" y="0" width="364" height="256" rx="16" fill="rgba(16,185,129,0.12)" stroke="#10b981" stroke-width="2" />
               <text x="28" y="44" fill="#6ee7b7" font-size="14" font-family="monospace" font-weight="700">CLIMATE DIVIDEND</text>
               <text x="28" y="112" fill="#f8fafc" font-size="46" font-family="monospace" font-weight="800">-7.8 亿吨</text>
               <text x="28" y="154" fill="#cbd5e1" font-size="18">2030 年全球道路交通年减排 CO₂</text>
               <text x="28" y="204" fill="#94a3b8" font-size="15">相当于种植约 350 亿棵成年乔木</text>
             </g>`
    }
  </g>
</svg>`;
}

export const VIDEO_BATCH_C_TEMPLATES: IShowcaseTemplate[] = [
  {
    id: 'age-of-discovery-map-video',
    title: '历史地理：大航海时代航线递进图解',
    description:
      '3 幕复古羊皮纸地图连续推演：同一海图上从绕行好望角、借季风抵印度到满载香料返航闭环。',
    prompt:
      '制作 3 幕复古羊皮纸航海地图递进解说动画（同一海图坐标与帆船状态连续推进）：第 1 幕展示达·伽马船队从里斯本沿非洲西岸南下突破好望角；第 2 幕保留第 1 幕已绘制航迹，承接从好望角乘印度洋西南季风直抵卡利卡特；第 3 幕保留前两段航迹并绘出绿色满载香料返航闭环与通关印章。',
    category: 'edu',
    mode: 'video',
    aspectRatio: '16:9',
    background: 'light-paper',
    stylePreset: 'editorial-diagram',
    tags: ['多场景解说', '历史地图', '大航海'],
    scenes: [
      {
        id: 'scene-discovery-1',
        title: '01 · 1488 突破好望角',
        durationMs: 4500,
        transition: 'fade',
        subtitle: '第一阶段：船队自里斯本南下绕过非洲最南端好望角，打通进入印度洋的关键门户。',
        stylePreset: 'editorial-diagram',
        svgMarkup: renderAgeOfDiscoveryStage(1),
      },
      {
        id: 'scene-discovery-2',
        title: '02 · 1498 借季风抵印度',
        durationMs: 4500,
        transition: 'slide-left',
        subtitle:
          '承接上幕航迹：帆船自好望角北上借助西南季风横渡印度洋，成功抵达香料重镇卡利卡特。',
        stylePreset: 'editorial-diagram',
        svgMarkup: renderAgeOfDiscoveryStage(2),
      },
      {
        id: 'scene-discovery-3',
        title: '03 · 1499 满载返航闭环',
        durationMs: 4500,
        transition: 'zoom',
        subtitle: '最终闭环：满载胡椒与肉桂的船队沿绿色航线凯旋里斯本，欧亚直航贸易网络正式确立。',
        stylePreset: 'editorial-diagram',
        svgMarkup: renderAgeOfDiscoveryStage(3),
      },
    ],
  },
  {
    id: 'history-documentary-printing',
    title: '历史纪录片：活字印刷与文艺复兴',
    description:
      '3 幕连贯工坊演进与底部欧洲藏书量进度条：1440 手抄本 → 1455 压印机 → 1500 全欧爆发。',
    prompt:
      '用 3 幕暖暗金历史纪录片风格制作活字印刷革命递进动画，固定三联工坊面板与底部欧洲藏书量长条图：第 1 幕聚焦 1440 年修道院手抄本瓶颈（3 万册）；第 2 幕点亮 1455 年古腾堡铅合金活字螺旋压印机，藏书条涨至 100 万册；第 3 幕点亮 1500 年全欧 250 城扩散网络，藏书条跃升至 2000 万册。',
    category: 'edu',
    mode: 'video',
    aspectRatio: '16:9',
    background: 'midnight',
    stylePreset: 'editorial-diagram',
    tags: ['多场景解说', '历史纪录片', '印刷术'],
    scenes: [
      {
        id: 'scene-print-1',
        title: '01 · 1440 手抄本瓶颈',
        durationMs: 4500,
        transition: 'fade',
        subtitle: '1440 年前欧洲书籍全靠修道院手工抄写，全欧藏书仅约 3 万册，知识高度垄断。',
        stylePreset: 'editorial-diagram',
        svgMarkup: renderPrintingHistoryStage(1),
      },
      {
        id: 'scene-print-2',
        title: '02 · 1455 古腾堡压印机',
        durationMs: 4500,
        transition: 'slide-left',
        subtitle: '1455 年古腾堡结合铅合金活字与螺旋压印机，复制效率飙升 30 倍，藏书迅速突破百万。',
        stylePreset: 'editorial-diagram',
        svgMarkup: renderPrintingHistoryStage(2),
      },
      {
        id: 'scene-print-3',
        title: '03 · 1500 全欧知识爆发',
        durationMs: 4500,
        transition: 'zoom',
        subtitle:
          '到 1500 年印刷工坊扩散至欧洲 250 座城市，藏书飙升至 2000 万册，直接点燃文艺复兴。',
        stylePreset: 'editorial-diagram',
        svgMarkup: renderPrintingHistoryStage(3),
      },
    ],
  },
  {
    id: 'quantum-superposition-edu',
    title: '硬核物理：量子叠加态与观测坍缩',
    description:
      '3 幕固定左侧布洛赫球 + 右侧实验腔实时联动：H 门制备叠加 → 双波相干干涉 → 激光观测 100% 坍缩。',
    prompt:
      '制作 3 幕硬核物理量子科普递进动画，左侧固定布洛赫球、右侧固定实验腔与实时概率条：第 1 幕展示 |0⟩ 通过 Hadamard 门进入 50%/50% 叠加态；第 2 幕同一量子态进入干涉腔形成蓝红双概率波相干叠加；第 3 幕激光探测介入，布洛赫球指针与概率柱瞬间坍缩锁定 100% |1⟩ 本征态。',
    category: 'edu',
    mode: 'video',
    aspectRatio: '16:9',
    background: 'dark-grid',
    stylePreset: 'minimal-tech',
    tags: ['多场景解说', '量子物理', '理工科普'],
    scenes: [
      {
        id: 'scene-quantum-1',
        title: '01 · Hadamard 门制备叠加态',
        durationMs: 4500,
        transition: 'fade',
        subtitle: '首先通过 Hadamard 量子门将基态 |0⟩ 旋转至赤道平面，制备出 50%/50% 叠加态。',
        stylePreset: 'minimal-tech',
        svgMarkup: renderQuantumSuperpositionStage(1),
      },
      {
        id: 'scene-quantum-2',
        title: '02 · 双路径概率波干涉',
        durationMs: 4500,
        transition: 'fade',
        subtitle: '在未被观测时，同一量子比特同时以蓝红两列概率波形态传播并发生相干干涉。',
        stylePreset: 'minimal-tech',
        svgMarkup: renderQuantumSuperpositionStage(2),
      },
      {
        id: 'scene-quantum-3',
        title: '03 · 观测引发波函数坍缩',
        durationMs: 4500,
        transition: 'zoom',
        subtitle: '激光探测器介入观测的瞬间，布洛赫球态矢与概率柱即刻坍缩并锁定为 100% |1⟩。',
        stylePreset: 'minimal-tech',
        svgMarkup: renderQuantumSuperpositionStage(3),
      },
    ],
  },
  {
    id: 'ev-battery-data-story',
    title: '数据新闻：动力电池降本与电动化拐点',
    description:
      '3 幕因果链数据叙事（固定顶部三联 KPI 因果条）：成本破 $115 → 区域渗透赛跑 → 2030 减排 7.8 亿吨。',
    prompt:
      '制作 3 幕深色数据新闻因果递进动画，顶部固定「成本→渗透率→减排」三联 KPI 因果条并逐幕点亮：第 1 幕绘制锂电成本跌破 $115/kWh 油电同价线；第 2 幕承接平价拐点展示中欧美新能源渗透率横向赛跑（中国 48%）；第 3 幕推演 2030 年全球 62% 渗透率与 7.8 亿吨年减排气候红利。',
    category: 'data',
    mode: 'video',
    aspectRatio: '16:9',
    background: 'dark-grid',
    stylePreset: 'data-journalism',
    tags: ['多场景解说', '数据新闻', '新能源'],
    scenes: [
      {
        id: 'scene-ev-1',
        title: '01 · 电池成本跌破平价线',
        durationMs: 4500,
        transition: 'fade',
        subtitle: '因：十年间锂电池包成本暴跌 70% 至 $115/kWh，正式击穿油电同价关键阈值。',
        stylePreset: 'data-journalism',
        svgMarkup: renderEvBatteryStoryStage(1),
      },
      {
        id: 'scene-ev-2',
        title: '02 · 区域渗透率加速赛跑',
        durationMs: 4500,
        transition: 'slide-left',
        subtitle: '果：平价拐点确立后，中国新能源渗透率率先冲至 48%，欧洲与美国紧随进入快车道。',
        stylePreset: 'data-journalism',
        svgMarkup: renderEvBatteryStoryStage(2),
      },
      {
        id: 'scene-ev-3',
        title: '03 · 2030 电动化与减排终局',
        durationMs: 4500,
        transition: 'zoom',
        subtitle: '终局：预计 2030 年全球渗透率将达 62%，每年减少约 7.8 亿吨道路交通碳排放。',
        stylePreset: 'data-journalism',
        svgMarkup: renderEvBatteryStoryStage(3),
      },
    ],
  },
];
