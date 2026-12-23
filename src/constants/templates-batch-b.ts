import type { IShowcaseTemplate } from '@/types/animation';

export const BATCH_B_TEMPLATES: IShowcaseTemplate[] = [
  {
    id: 'vintage-parchment-map',
    title: '复古牛皮纸：丝绸之路古地图航线',
    description:
      '参考复古牛皮纸地图风：暖棕羊皮纸底色 + 罗盘玫瑰旋转 + 虚线商道与驼铃节点逐点亮起。',
    prompt:
      '复刻复古牛皮纸历史地图动画风格，绘制丝绸之路商道图：暖棕羊皮纸径向渐变背景配经纬虚线与古典双线边框，右下角装饰旋转罗盘玫瑰，从长安经敦煌、撒马尔罕到君士坦丁堡以红棕色虚线路径动态描边推进，沿途城市圆点与古风标签依次弹出。',
    category: 'edu',
    mode: 'svg',
    aspectRatio: '16:9',
    background: 'light-paper',
    stylePreset: 'marker-sketch',
    tags: ['复古牛皮纸', '地图动画', '历史科普'],
    scenes: [
      {
        id: 'scene-silk-1',
        title: '丝绸之路复古地图航线',
        durationMs: 6500,
        transition: 'fade',
        subtitle: '',
        stylePreset: 'marker-sketch',
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes routeTrace {
      0% { stroke-dashoffset: 1120; opacity: 0.35; }
      100% { stroke-dashoffset: 0; opacity: 1; }
    }
    @keyframes compassSpin {
      0% { transform: rotate(-18deg); }
      50% { transform: rotate(18deg); }
      100% { transform: rotate(-18deg); }
    }
    @keyframes pinPop {
      0% { opacity: 0.25; transform: scale(0.8); }
      100% { opacity: 1; transform: scale(1); }
    }
    .silk-route { stroke-dasharray: 1120; animation: routeTrace 3.6s cubic-bezier(0.22, 1, 0.36, 1) both; }
    .sea-route { stroke-dasharray: 900; animation: routeTrace 3.8s 0.4s cubic-bezier(0.22, 1, 0.36, 1) both; }
    .compass { transform-box: view-box; transform-origin: 1090px 548px; animation: compassSpin 8s ease-in-out infinite; }
    .p1 { transform-box: fill-box; transform-origin: center; animation: pinPop 0.5s 0.1s both; }
    .p2 { transform-box: fill-box; transform-origin: center; animation: pinPop 0.5s 0.8s both; }
    .p3 { transform-box: fill-box; transform-origin: center; animation: pinPop 0.5s 1.6s both; }
    .p4 { transform-box: fill-box; transform-origin: center; animation: pinPop 0.5s 2.4s both; }
  </style>
  <defs>
    <radialGradient id="parchGrad" cx="48%" cy="46%" r="68%">
      <stop offset="0%" stop-color="#f3e5c7" />
      <stop offset="70%" stop-color="#dfc396" />
      <stop offset="100%" stop-color="#b89262" />
    </radialGradient>
  </defs>
  <rect width="1280" height="720" fill="url(#parchGrad)" />
  <rect x="28" y="28" width="1224" height="664" rx="10" fill="none" stroke="#5c3d22" stroke-width="3" />
  <rect x="40" y="40" width="1200" height="640" rx="6" fill="none" stroke="rgba(92,61,34,0.45)" stroke-width="1.5" />
  <g stroke="rgba(92,61,34,0.16)" stroke-width="1" stroke-dasharray="6 6">
    <line x1="40" y1="190" x2="1240" y2="190" />
    <line x1="40" y1="360" x2="1240" y2="360" />
    <line x1="40" y1="530" x2="1240" y2="530" />
    <line x1="280" y1="40" x2="280" y2="680" />
    <line x1="560" y1="40" x2="560" y2="680" />
    <line x1="840" y1="40" x2="840" y2="680" />
    <line x1="1100" y1="40" x2="1100" y2="680" />
  </g>
  <path d="M 110 215 Q 240 165 390 198 T 660 220 T 940 195 L 1160 250 L 1120 420 Q 980 485 830 435 T 540 468 T 240 425 Z" fill="rgba(166,124,78,0.28)" stroke="rgba(92,61,34,0.42)" stroke-width="2" />
  <path d="M 590 250 L 615 210 L 640 250 Z M 630 260 L 658 214 L 686 260 Z M 672 252 L 696 218 L 720 252 Z" fill="rgba(92,61,34,0.24)" stroke="#6b4423" stroke-width="1.5" />
  <text x="655" y="284" text-anchor="middle" fill="#5c3d22" font-size="14" font-family="serif" font-style="italic">帕米尔高原 · Pamir</text>
  <path class="silk-route" d="M 1010 318 C 910 290, 840 312, 765 292 C 675 268, 560 326, 468 300 C 370 274, 290 330, 198 302" fill="none" stroke="#9b2226" stroke-width="5" stroke-linecap="round" />
  <path class="sea-route" d="M 1010 318 C 970 430, 820 500, 650 475 C 480 450, 340 440, 215 390" fill="none" stroke="#1d4e89" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="10 8" />
  <g class="p1">
    <circle cx="1010" cy="318" r="10" fill="#9b2226" stroke="#f8efe0" stroke-width="3" />
    <rect x="944" y="266" width="132" height="34" rx="6" fill="#3e2723" />
    <text x="1010" y="289" text-anchor="middle" fill="#fde68a" font-size="16" font-weight="700">长安 Chang'an</text>
  </g>
  <g class="p2">
    <circle cx="765" cy="292" r="9" fill="#9b2226" stroke="#f8efe0" stroke-width="3" />
    <rect x="708" y="314" width="114" height="32" rx="6" fill="#f8efe0" stroke="#5c3d22" stroke-width="2" />
    <text x="765" y="336" text-anchor="middle" fill="#3e2723" font-size="15" font-weight="700">敦煌 Dunhuang</text>
  </g>
  <g class="p3">
    <circle cx="468" cy="300" r="9" fill="#9b2226" stroke="#f8efe0" stroke-width="3" />
    <rect x="404" y="248" width="128" height="32" rx="6" fill="#f8efe0" stroke="#5c3d22" stroke-width="2" />
    <text x="468" y="270" text-anchor="middle" fill="#3e2723" font-size="15" font-weight="700">撒马尔罕</text>
  </g>
  <g class="p4">
    <circle cx="198" cy="302" r="10" fill="#9b2226" stroke="#f8efe0" stroke-width="3" />
    <rect x="122" y="248" width="152" height="34" rx="6" fill="#3e2723" />
    <text x="198" y="271" text-anchor="middle" fill="#fde68a" font-size="15" font-weight="700">君士坦丁堡</text>
  </g>
  <g class="compass">
    <circle cx="1090" cy="548" r="64" fill="rgba(248,239,224,0.65)" stroke="#5c3d22" stroke-width="2.5" />
    <circle cx="1090" cy="548" r="52" fill="none" stroke="rgba(92,61,34,0.5)" stroke-width="1.5" stroke-dasharray="4 4" />
    <polygon points="1090,492 1102,548 1090,562 1078,548" fill="#9b2226" />
    <polygon points="1090,604 1102,548 1090,534 1078,548" fill="#3e2723" />
    <polygon points="1146,548 1090,538 1078,548 1090,558" fill="#5c3d22" />
    <polygon points="1034,548 1090,538 1102,548 1090,558" fill="#7c5230" />
    <text x="1090" y="480" text-anchor="middle" fill="#3e2723" font-size="15" font-family="serif" font-weight="700">N</text>
  </g>
  <g transform="translate(80, 74)">
    <rect x="0" y="0" width="430" height="92" rx="8" fill="rgba(62,39,35,0.9)" />
    <text x="24" y="40" fill="#fde68a" font-size="28" font-family="serif" font-weight="800">丝绸之路 · 欧亚古道</text>
    <text x="24" y="72" fill="#e5d5b7" font-size="15" font-family="monospace">138 BC — 1453 AD · CARTOGRAPHY ARCHIVE</text>
  </g>
</svg>`,
      },
    ],
  },
  {
    id: 'ink-wash-landscape',
    title: '水墨国风：远山云雾与孤舟诗意',
    description: '参考水墨国风故事风：宣纸纹理底色 + 层叠水墨远山 + 朱红印章与飘渺烟云动画。',
    prompt:
      '复刻水墨国风故事动画风格：温暖宣纸渐变底色上，右上角一轮淡朱红旭日缓慢上升，四层深浅浓淡的水墨远山剪影错落排布，山间乳白烟云缓慢横飘，左下角水面轻舟随涟漪微微摇曳，右下角朱红篆刻印章「墨韵」点缀。',
    category: 'edu',
    mode: 'svg',
    aspectRatio: '16:9',
    background: 'light-paper',
    stylePreset: 'marker-sketch',
    tags: ['水墨国风', '文化叙事', '宣纸美学'],
    scenes: [
      {
        id: 'scene-ink-1',
        title: '水墨山水与轻舟',
        durationMs: 6500,
        transition: 'fade',
        subtitle: '',
        stylePreset: 'marker-sketch',
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes mistDrift {
      0% { transform: translateX(-28px); }
      50% { transform: translateX(28px); }
      100% { transform: translateX(-28px); }
    }
    @keyframes boatFloat {
      0%, 100% { transform: translateY(0px) rotate(0deg); }
      50% { transform: translateY(-7px) rotate(-1.5deg); }
    }
    @keyframes sunRise {
      0% { transform: translateY(16px); opacity: 0.72; }
      50% { transform: translateY(-8px); opacity: 0.96; }
      100% { transform: translateY(16px); opacity: 0.72; }
    }
    @keyframes birdFly {
      0% { transform: translate(0, 0); }
      50% { transform: translate(18px, -10px); }
      100% { transform: translate(0, 0); }
    }
    .mist-a { animation: mistDrift 10s ease-in-out infinite; }
    .mist-b { animation: mistDrift 13s 1.5s ease-in-out infinite; }
    .boat { transform-box: fill-box; transform-origin: center; animation: boatFloat 4.2s ease-in-out infinite; }
    .sun { animation: sunRise 9s ease-in-out infinite; }
    .birds { animation: birdFly 6s ease-in-out infinite; }
  </style>
  <defs>
    <linearGradient id="paperBg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#f7f2e7" />
      <stop offset="65%" stop-color="#ebe2cf" />
      <stop offset="100%" stop-color="#dfd3bc" />
    </linearGradient>
    <linearGradient id="mtnFar" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#7c8789" stop-opacity="0.45" />
      <stop offset="100%" stop-color="#ebe2cf" stop-opacity="0.05" />
    </linearGradient>
    <linearGradient id="mtnMid" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#414c50" stop-opacity="0.72" />
      <stop offset="100%" stop-color="#b8b5aa" stop-opacity="0.15" />
    </linearGradient>
    <linearGradient id="mtnNear" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1e2426" stop-opacity="0.92" />
      <stop offset="100%" stop-color="#3c4447" stop-opacity="0.45" />
    </linearGradient>
  </defs>
  <rect width="1280" height="720" fill="url(#paperBg)" />
  <circle class="sun" cx="930" cy="210" r="82" fill="#c0392b" opacity="0.82" />
  <path d="M 0 420 Q 180 280 380 365 T 760 315 T 1120 380 L 1280 340 L 1280 620 L 0 620 Z" fill="url(#mtnFar)" />
  <g class="birds" fill="none" stroke="#2c3539" stroke-width="2.5" stroke-linecap="round">
    <path d="M 740 180 Q 752 168 764 180 Q 776 168 788 180" />
    <path d="M 804 156 Q 814 146 824 156 Q 834 146 844 156" />
  </g>
  <path d="M 0 490 Q 220 310 470 430 T 910 380 L 1280 465 L 1280 660 L 0 660 Z" fill="url(#mtnMid)" />
  <g class="mist-a" fill="#f7f2e7" opacity="0.62">
    <ellipse cx="320" cy="458" rx="280" ry="26" />
    <ellipse cx="860" cy="432" rx="310" ry="24" />
  </g>
  <path d="M 0 560 Q 150 400 320 510 Q 430 560 560 595 L 0 680 Z" fill="url(#mtnNear)" />
  <path d="M 940 590 Q 1120 440 1280 510 L 1280 720 L 820 720 Z" fill="url(#mtnNear)" />
  <g class="mist-b" fill="#f7f2e7" opacity="0.5">
    <ellipse cx="640" cy="548" rx="340" ry="20" />
  </g>
  <g stroke="rgba(44,53,57,0.22)" stroke-width="2" fill="none" stroke-linecap="round">
    <line x1="200" y1="628" x2="480" y2="628" />
    <line x1="560" y1="654" x2="820" y2="654" />
    <line x1="340" y1="678" x2="640" y2="678" />
  </g>
  <g class="boat" transform="translate(520, 560)">
    <path d="M 0 38 Q 62 62 138 38 L 122 24 L 18 24 Z" fill="#1e2426" />
    <path d="M 38 24 Q 68 -8 96 24 Z" fill="#414c50" />
    <line x1="110" y1="24" x2="148" y2="-16" stroke="#1e2426" stroke-width="3" stroke-linecap="round" />
    <line x1="148" y1="-16" x2="162" y2="56" stroke="#2c3539" stroke-width="1.5" />
    <circle cx="102" cy="12" r="7" fill="#1e2426" />
  </g>
  <g transform="translate(106, 98)">
    <text x="0" y="0" fill="#1e2426" font-size="52" font-family="serif" font-weight="800" letter-spacing="8">山水之间</text>
    <text x="4" y="44" fill="#5a6568" font-size="20" font-family="serif" letter-spacing="4">孤舟蓑笠翁 · 独钓寒江雪</text>
    <rect x="4" y="68" width="120" height="3" fill="#c0392b" />
  </g>
  <g transform="translate(1110, 588)">
    <rect x="0" y="0" width="64" height="64" rx="8" fill="#c0392b" />
    <text x="32" y="29" text-anchor="middle" fill="#f7f2e7" font-size="20" font-family="serif" font-weight="800">水墨</text>
    <text x="32" y="53" text-anchor="middle" fill="#f7f2e7" font-size="20" font-family="serif" font-weight="800">国风</text>
  </g>
</svg>`,
      },
    ],
  },
  {
    id: 'terrain-pin-map',
    title: '地形渲染地图：高原山脉与定位图钉',
    description: '参考地形渲染地图风：分层等高线地形块 + 虚线穿越路径 + 红黄双色图钉呼吸脉冲。',
    prompt:
      '复刻地形渲染地图动画风格：橄榄绿与暖沙色多层平滑等高线描绘山地地形，一条鲜红色虚线登山/穿越路径从山脚蜿蜒攀升至海拔 4,260m 山顶，终点处鲜红定位图钉弹跳落位并扩散金色光环，底部悬浮海拔剖面曲线小卡。',
    category: 'edu',
    mode: 'svg',
    aspectRatio: '16:9',
    background: 'light-paper',
    stylePreset: 'data-journalism',
    tags: ['地形渲染地图', '等高线', '地理科普'],
    scenes: [
      {
        id: 'scene-terrain-1',
        title: '地形等高线与路线图钉',
        durationMs: 6000,
        transition: 'fade',
        subtitle: '',
        stylePreset: 'data-journalism',
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes pathClimb {
      0% { stroke-dashoffset: 840; }
      100% { stroke-dashoffset: 0; }
    }
    @keyframes pinDrop {
      0% { transform: translateY(-28px); opacity: 0.4; }
      65% { transform: translateY(4px); opacity: 1; }
      100% { transform: translateY(0); opacity: 1; }
    }
    @keyframes ringPulse {
      0% { transform: scale(0.7); opacity: 0.9; }
      100% { transform: scale(2.1); opacity: 0; }
    }
    .climb { stroke-dasharray: 840; animation: pathClimb 2.8s ease-out both; }
    .pin { transform-box: fill-box; transform-origin: bottom center; animation: pinDrop 0.9s 1.6s cubic-bezier(0.22, 1, 0.36, 1) both; }
    .halo { transform-box: fill-box; transform-origin: center; animation: ringPulse 2s ease-out infinite; }
  </style>
  <rect width="1280" height="720" fill="#a8c7a3" />
  <path d="M 0 140 Q 260 60 540 160 T 1040 110 L 1280 180 L 1280 720 L 0 720 Z" fill="#8fb384" />
  <path d="M 140 640 Q 210 380 460 280 Q 740 170 960 290 Q 1120 380 1050 610 Q 820 710 460 690 Z" fill="#c7b98f" stroke="rgba(82,72,48,0.28)" stroke-width="2" />
  <path d="M 270 570 Q 330 390 540 315 Q 760 240 905 330 Q 1005 405 935 555 Q 750 635 500 620 Z" fill="#d9c69b" stroke="rgba(82,72,48,0.28)" stroke-width="2" />
  <path d="M 410 500 Q 470 365 650 325 Q 815 295 865 378 Q 890 465 765 535 Q 585 570 410 500 Z" fill="#e6d6b0" stroke="rgba(82,72,48,0.3)" stroke-width="2" />
  <path d="M 565 440 Q 625 352 735 348 Q 805 358 795 422 Q 740 482 615 478 Z" fill="#f3ebd3" stroke="rgba(82,72,48,0.32)" stroke-width="2" />
  <path class="climb" d="M 168 588 C 280 540, 340 450, 468 468 C 560 480, 620 420, 718 394" fill="none" stroke="#dc2626" stroke-width="6" stroke-linecap="round" stroke-dasharray="14 10" />
  <circle cx="168" cy="588" r="11" fill="#eab308" stroke="#1c1917" stroke-width="3" />
  <text x="168" y="624" text-anchor="middle" fill="#1c1917" font-size="16" font-weight="800">大本营 2,840m</text>
  <circle class="halo" cx="718" cy="394" r="24" fill="none" stroke="#dc2626" stroke-width="4" />
  <circle cx="718" cy="394" r="9" fill="#dc2626" stroke="#ffffff" stroke-width="3" />
  <g class="pin" transform="translate(694, 326)">
    <path d="M 24 0 C 10 0 0 10 0 24 C 0 42 24 68 24 68 C 24 68 48 42 48 24 C 48 10 38 0 24 0 Z" fill="#dc2626" stroke="#ffffff" stroke-width="3" />
    <circle cx="24" cy="24" r="9" fill="#fde047" />
  </g>
  <g transform="translate(762, 304)">
    <rect x="0" y="0" width="186" height="44" rx="10" fill="rgba(28,25,23,0.9)" />
    <text x="93" y="28" text-anchor="middle" fill="#fde047" font-size="17" font-weight="800">主峰 4,260m</text>
  </g>
  <g transform="translate(64, 58)">
    <rect x="0" y="0" width="380" height="86" rx="14" fill="rgba(28,25,23,0.88)" />
    <text x="24" y="38" fill="#ffffff" font-size="24" font-weight="800">地形等高线穿越路线</text>
    <text x="24" y="68" fill="#fde047" font-size="14" font-family="monospace">DISTANCE 14.8KM · GAIN +1,420M</text>
  </g>
  <g transform="translate(876, 540)">
    <rect x="0" y="0" width="340" height="122" rx="16" fill="rgba(28,25,23,0.9)" />
    <text x="22" y="32" fill="#94a3b8" font-size="12" font-family="monospace">ELEVATION PROFILE</text>
    <path d="M 22 96 L 78 86 L 136 68 L 194 74 L 252 46 L 312 34 L 312 104 L 22 104 Z" fill="rgba(234,179,8,0.28)" />
    <path class="climb" d="M 22 96 L 78 86 L 136 68 L 194 74 L 252 46 L 312 34" fill="none" stroke="#eab308" stroke-width="3.5" stroke-linecap="round" />
  </g>
</svg>`,
      },
    ],
  },
  {
    id: 'harbor-nautical-chart',
    title: '港湾航海图：跨海航道与货轮轨迹',
    description: '参考港湾航海图风：浅蓝海图等深线 + 海岸陆地轮廓 + 航线虚线与灯塔信号扫光。',
    prompt:
      '复刻港湾航海图动画风格：清爽浅海蓝等深线底色配暖米色半岛陆地与港口泊位，航道虚线从主港湾蜿蜒驶向海峡出口，微型白色货轮沿航道缓慢推进，岬角红白灯塔持续旋转发射柔和光束。',
    category: 'edu',
    mode: 'svg',
    aspectRatio: '16:9',
    background: 'light-paper',
    stylePreset: 'data-journalism',
    tags: ['港湾航海图', '海图动画', '物流路线'],
    scenes: [
      {
        id: 'scene-harbor-1',
        title: '港湾航道与灯塔扫描',
        durationMs: 6000,
        transition: 'fade',
        subtitle: '',
        stylePreset: 'data-journalism',
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes laneDash {
      0% { stroke-dashoffset: 180; }
      100% { stroke-dashoffset: 0; }
    }
    @keyframes shipSail {
      0% { transform: translate(0px, 0px); }
      50% { transform: translate(110px, -42px); }
      100% { transform: translate(220px, -68px); }
    }
    @keyframes beamSweep {
      0%, 100% { transform: rotate(-22deg); opacity: 0.45; }
      50% { transform: rotate(22deg); opacity: 0.85; }
    }
    .lane { stroke-dasharray: 16 12; animation: laneDash 2.6s linear infinite; }
    .ship { animation: shipSail 6s ease-in-out infinite; }
    .light-beam { transform-box: view-box; transform-origin: 430px 268px; animation: beamSweep 3.8s ease-in-out infinite; }
  </style>
  <rect width="1280" height="720" fill="#cbe5f4" />
  <path d="M 0 380 Q 320 260 660 360 T 1280 280 L 1280 720 L 0 720 Z" fill="#b4d8ee" />
  <path d="M 0 490 Q 360 390 740 470 T 1280 410 L 1280 720 L 0 720 Z" fill="#9ccae6" />
  <path d="M 0 0 L 520 0 Q 485 170 430 268 Q 320 300 220 245 Q 110 310 0 290 Z" fill="#e6dfc9" stroke="#9e957b" stroke-width="3" />
  <path d="M 1280 720 L 760 720 Q 820 560 950 515 Q 1080 475 1170 380 L 1280 345 Z" fill="#e6dfc9" stroke="#9e957b" stroke-width="3" />
  <polygon class="light-beam" points="430,268 740,145 760,245" fill="rgba(250,204,21,0.34)" />
  <circle cx="430" cy="268" r="14" fill="#dc2626" stroke="#ffffff" stroke-width="4" />
  <path class="lane" d="M 210 340 C 380 420, 580 390, 760 310 C 920 240, 1080 220, 1220 190" fill="none" stroke="#0369a1" stroke-width="5" stroke-linecap="round" />
  <g class="ship" transform="translate(360, 386)">
    <polygon points="0,10 64,10 78,0 14,0" fill="#1e293b" />
    <rect x="18" y="-12" width="16" height="12" fill="#f97316" />
    <rect x="38" y="-12" width="16" height="12" fill="#38bdf8" />
  </g>
  <g transform="translate(64, 52)">
    <rect x="0" y="0" width="380" height="86" rx="12" fill="#ffffff" stroke="#0369a1" stroke-width="2" />
    <text x="24" y="38" fill="#0f172a" font-size="24" font-weight="800">港湾航道与船舶追踪</text>
    <text x="24" y="68" fill="#0369a1" font-size="14" font-family="monospace">DEPTH 18.5M · CHANNEL CLEAR</text>
  </g>
  <g transform="translate(88, 608)">
    <rect x="0" y="0" width="240" height="58" rx="12" fill="rgba(15,23,42,0.88)" />
    <text x="22" y="36" fill="#fde047" font-size="16" font-family="monospace" font-weight="700">VESSEL #SG-204 · 14.2 KT</text>
  </g>
</svg>`,
      },
    ],
  },
];
