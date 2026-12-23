import type { IShowcaseTemplate } from '@/types/animation';

function renderRailB(steps: string[], activeIndex: number, accent: string, dark = true): string {
  const w = 1112 / steps.length;
  const muted = dark ? '#64748b' : '#78716c';
  const activeTxt = dark ? '#f8fafc' : '#1c1917';
  const doneTxt = dark ? '#6ee7b7' : '#15803d';
  const idleBg = dark ? 'rgba(255,255,255,0.08)' : 'rgba(28,25,23,0.12)';
  return `<g>${steps
    .map((s, i) => {
      const x = 84 + i * w;
      const done = i < activeIndex;
      const cur = i === activeIndex;
      return `<rect x="${x}" y="42" width="${Math.round(w - 14)}" height="6" rx="3" fill="${cur ? accent : done ? '#10b981' : idleBg}" />
      <text x="${x}" y="70" fill="${cur ? activeTxt : done ? doneTxt : muted}" font-size="13" font-family="monospace" font-weight="${cur ? '800' : '600'}">${done ? '✓ ' : `0${i + 1} · `}${s}</text>`;
    })
    .join('')}</g>`;
}

function renderCaseDossierStage(act: 1 | 2 | 3): string {
  const rail = renderRailB(
    ['深夜异常告警', '红线溯源跳板链路', '精准封禁结案'],
    act - 1,
    '#f43f5e',
  );
  const title =
    act === 1
      ? '第 1 幕：02:14 网关突现 18,400 req/s 异常洪峰，锁定初始线索'
      : act === 2
        ? '第 2 幕：顺着同一张证据墙红线反查，揪出海外代理跳板与肉鸡集群'
        : '第 3 幕：在证据墙下游一键部署 WAF 规则，洪峰归零正式结案';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes caseDraw { 0% { stroke-dashoffset: 480; } 100% { stroke-dashoffset: 0; } }
    @keyframes casePulse { 0%, 100% { transform: scale(1); opacity: 0.9; } 50% { transform: scale(1.45); opacity: 0.2; } }
    @keyframes stampIn { 0% { transform: scale(1.6) rotate(-14deg); opacity: 0.2; } 100% { transform: scale(1) rotate(-8deg); opacity: 1; } }
    .red-line { stroke-dasharray: 480; animation: caseDraw 1.2s ease-out both; }
    .alert-ring { transform-box: fill-box; transform-origin: center; animation: casePulse 1.6s ease-in-out infinite; }
    .stamp { transform-box: fill-box; transform-origin: center; animation: stampIn 0.55s 0.2s cubic-bezier(0.22, 1, 0.36, 1) both; }
  </style>
  <rect width="1280" height="720" fill="#120f12" />
  ${rail}
  <text x="84" y="124" fill="#f8fafc" font-size="33" font-weight="900">${title}</text>
  <rect x="84" y="160" width="1112" height="500" rx="22" fill="#1c171a" stroke="#3f3338" stroke-width="2" />

  <g>
    <rect x="128" y="246" width="260" height="176" rx="16" fill="#271f23" stroke="${act === 3 ? '#10b981' : '#f43f5e'}" stroke-width="2.5" />
    <circle class="alert-ring" cx="164" cy="282" r="14" fill="none" stroke="${act === 3 ? '#10b981' : '#f43f5e'}" stroke-width="2" />
    <circle cx="164" cy="282" r="6" fill="${act === 3 ? '#10b981' : '#f43f5e'}" />
    <text x="188" y="288" fill="${act === 3 ? '#6ee7b7' : '#fda4af'}" font-size="14" font-family="monospace">CLUE #01 · GATEWAY</text>
    <text x="154" y="336" fill="#f8fafc" font-size="23" font-weight="800">核心支付网关</text>
    <text x="154" y="374" fill="${act === 3 ? '#6ee7b7' : '#fb7185'}" font-size="18" font-family="monospace">${act === 3 ? 'QPS 恢复正常: 420/s' : '异常洪峰: 18,400/s'}</text>
  </g>

  ${
    act >= 2
      ? `<path class="red-line" d="M 388 334 L 510 334" stroke="${act === 3 ? '#10b981' : '#f43f5e'}" stroke-width="4" fill="none" />
      <g>
        <rect x="510" y="246" width="260" height="176" rx="16" fill="#271f23" stroke="${act === 3 ? '#f59e0b' : '#f97316'}" stroke-width="2.5" />
        <text x="536" y="288" fill="#fdba74" font-size="14" font-family="monospace">CLUE #02 · PROXY</text>
        <text x="536" y="336" fill="#f8fafc" font-size="23" font-weight="800">境外伪造代理跳板</text>
        <text x="536" y="374" fill="#fed7aa" font-size="16" font-family="monospace">ASN-49210 · 64 节点</text>
      </g>
      <path class="red-line" d="M 770 334 L 892 334" stroke="${act === 3 ? '#f59e0b' : '#f43f5e'}" stroke-width="4" fill="none" />
      <g>
        <rect x="892" y="246" width="260" height="176" rx="16" fill="#271f23" stroke="#f43f5e" stroke-width="2.5" />
        <text x="918" y="288" fill="#fda4af" font-size="14" font-family="monospace">CLUE #03 · SOURCE</text>
        <text x="918" y="336" fill="#f8fafc" font-size="23" font-weight="800">恶意爬虫肉鸡群</text>
        <text x="918" y="374" fill="#fca5a5" font-size="16" font-family="monospace">${act === 3 ? '已拉黑 1,280 IP ✓' : '持续撞库扫描中...'}</text>
      </g>`
      : `<rect x="510" y="246" width="642" height="176" rx="16" fill="rgba(255,255,255,0.02)" stroke="#44383d" stroke-dasharray="8 8" />
      <text x="831" y="342" text-anchor="middle" fill="#786870" font-size="20">正在提取访问日志与指纹特征，等待溯源上游攻击源...</text>`
  }

  <rect x="128" y="476" width="1024" height="136" rx="16" fill="#161215" stroke="rgba(255,255,255,0.1)" />
  <text x="158" y="520" fill="#94a3b8" font-size="14" font-family="monospace">TIMELINE LOG · CASE #2026-0412</text>
  <text x="158" y="564" fill="#f8fafc" font-size="21" font-weight="700">${
    act === 1
      ? '02:14 触发 P0 告警 → 发现 92% 请求携带同一异常 JA3 TLS 指纹'
      : act === 2
        ? '02:19 沿指纹反查 → 锁定 64 个代理跳板与幕后 1,280 台僵尸主机'
        : '02:23 下发边缘 WAF 挑战与 IP 封禁 → 业务零受损，案件完结 ✓'
  }</text>
  ${
    act === 3
      ? `<g class="stamp">
      <rect x="920" y="494" width="204" height="68" rx="10" fill="rgba(16,185,129,0.2)" stroke="#10b981" stroke-width="3.5" />
      <text x="1022" y="538" text-anchor="middle" fill="#6ee7b7" font-size="26" font-weight="900">CASE CLOSED</text>
    </g>`
      : ''
  }
</svg>`;
}

function renderStickmanCompoundStage(act: 1 | 2 | 3): string {
  const rail = renderRailB(
    ['第 1–5 年：平缓蓄力期', '第 15 年：复利拐点显现', '第 30 年：登顶 3.4× 差距'],
    act - 1,
    '#f97316',
    false,
  );
  const title =
    act === 1
      ? '第 1 幕：前 5 年每天坚持定投，橙色复利线几乎贴着灰色死工资'
      : act === 2
        ? '第 2 幕：同一条曲线走到第 15 年，火柴人爬上陡坡、复利明显甩开线性'
        : '第 3 幕：坚持到第 30 年，同一条复利曲线冲上 122 万顶峰';

  const curveD =
    act === 1
      ? 'M 150 568 Q 250 562 340 548'
      : act === 2
        ? 'M 150 568 Q 380 556 660 448'
        : 'M 150 568 Q 480 554 780 398 T 1110 198';
  const manX = act === 1 ? 340 : act === 2 ? 660 : 1110;
  const manY = act === 1 ? 548 : act === 2 ? 448 : 198;
  const valText = act === 1 ? '¥6.8万' : act === 2 ? '¥34.6万' : '¥122.4万';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes stkDraw { 0% { stroke-dashoffset: 1200; } 100% { stroke-dashoffset: 0; } }
    @keyframes stkBounce { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-7px); } }
    .comp-curve { stroke-dasharray: 1200; animation: stkDraw 1.4s ease-out both; }
    .hero-man { animation: stkBounce 1.8s ease-in-out infinite; }
  </style>
  <rect width="1280" height="720" fill="#faf6ee" />
  ${rail}
  <text x="84" y="124" fill="#1c1917" font-size="33" font-weight="900">${title}</text>
  <line x1="150" y1="572" x2="1140" y2="572" stroke="#78716c" stroke-width="3" />
  <line x1="150" y1="184" x2="150" y2="572" stroke="#78716c" stroke-width="3" />
  <line x1="150" y1="568" x2="1110" y2="438" stroke="#a8a29e" stroke-width="4" stroke-dasharray="10 8" />
  <text x="1110" y="468" text-anchor="end" fill="#78716c" font-size="16" font-weight="700">单纯攒钱（线性 36万）</text>

  <path class="comp-curve" d="${curveD}" fill="none" stroke="#f97316" stroke-width="7" stroke-linecap="round" />

  <circle cx="340" cy="548" r="7" fill="#f97316" />
  <text x="340" y="608" text-anchor="middle" fill="#57534e" font-size="16" font-family="monospace">第 5 年</text>
  ${
    act >= 2
      ? `<circle cx="660" cy="448" r="8" fill="#f97316" />
      <text x="660" y="608" text-anchor="middle" fill="#57534e" font-size="16" font-family="monospace">第 15 年（拐点）</text>`
      : ''
  }
  ${
    act === 3
      ? `<circle cx="1110" cy="198" r="10" fill="#ea580c" />
      <text x="1110" y="608" text-anchor="middle" fill="#ea580c" font-size="16" font-family="monospace" font-weight="800">第 30 年（登顶）</text>`
      : ''
  }

  <g class="hero-man" transform="translate(${manX}, ${manY - 54})">
    <circle cx="0" cy="-24" r="14" fill="none" stroke="#1c1917" stroke-width="4" />
    <line x1="0" y1="-10" x2="0" y2="24" stroke="#1c1917" stroke-width="4" stroke-linecap="round" />
    <line x1="-18" y1="2" x2="18" y2="-6" stroke="#1c1917" stroke-width="4" stroke-linecap="round" />
    <line x1="0" y1="24" x2="-14" y2="48" stroke="#1c1917" stroke-width="4" stroke-linecap="round" />
    <line x1="0" y1="24" x2="14" y2="48" stroke="#1c1917" stroke-width="4" stroke-linecap="round" />
    <rect x="-56" y="-76" width="112" height="36" rx="10" fill="#f97316" />
    <text x="0" y="-52" text-anchor="middle" fill="#ffffff" font-size="18" font-weight="900">${valText}</text>
  </g>
</svg>`;
}

function renderEnglishPhonicsStage(act: 1 | 2 | 3): string {
  const rail = renderRailB(
    ['自然拼读拆解', '真实语境例句', '同根词族拓展'],
    act - 1,
    '#38bdf8',
    false,
  );
  const title =
    act === 1
      ? '第 1 幕：按音节拆开高频词 EXPLORE，先读准发音与词根'
      : act === 2
        ? '第 2 幕：保留顶部单词卡，直接带入高频日常语境例句'
        : '第 3 幕：从同一个核心词根向外长出 3 个派生高频词，一记记一串';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes engPop { 0% { opacity: 0.25; transform: translateY(14px); } 100% { opacity: 1; transform: translateY(0); } }
    .eng-in { animation: engPop 0.65s 0.15s ease-out both; }
  </style>
  <rect width="1280" height="720" fill="#f8fafc" />
  ${rail}
  <text x="84" y="124" fill="#0f172a" font-size="33" font-weight="900">${title}</text>

  <rect x="84" y="160" width="1112" height="148" rx="22" fill="#0f172a" />
  <rect x="124" y="192" width="144" height="84" rx="16" fill="rgba(56,189,248,0.22)" stroke="#38bdf8" stroke-width="2.5" />
  <text x="196" y="246" text-anchor="middle" fill="#7dd3fc" font-size="38" font-weight="900">EX</text>
  <text x="294" y="244" text-anchor="middle" fill="#94a3b8" font-size="30">+</text>
  <rect x="320" y="192" width="230" height="84" rx="16" fill="rgba(249,115,22,0.22)" stroke="#f97316" stroke-width="2.5" />
  <text x="435" y="246" text-anchor="middle" fill="#fed7aa" font-size="38" font-weight="900">PLORE</text>
  <text x="610" y="226" fill="#f8fafc" font-size="28" font-weight="800">/ɪkˈsplɔːr/  v. 探索；探险</text>
  <text x="610" y="266" fill="#94a3b8" font-size="18">词根拆解：ex-（向外）+ plore（呼喊、探寻）</text>

  <g class="eng-in">
    ${
      act === 1
        ? `<rect x="84" y="344" width="1112" height="304" rx="22" fill="#ffffff" stroke="#e2e8f0" stroke-width="2" />
        <text x="132" y="408" fill="#0284c7" font-size="16" font-family="monospace" font-weight="800">PHONICS RHYTHM · 2 SYLLABLES</text>
        <text x="132" y="486" fill="#0f172a" font-size="36" font-weight="800">轻读 ex-（/ɪk/） → 重读 -PLORE（/ˈsplɔːr/）</text>
        <text x="132" y="556" fill="#475569" font-size="22">联想法：大步走出去（ex-）探索未知世界（plore），5 秒牢记拼写。</text>`
        : act === 2
          ? `<rect x="84" y="344" width="1112" height="304" rx="22" fill="#ffffff" stroke="#38bdf8" stroke-width="2.5" />
        <text x="132" y="404" fill="#0284c7" font-size="16" font-family="monospace" font-weight="800">CONTEXT SENTENCE · 场景应用</text>
        <text x="132" y="476" fill="#0f172a" font-size="34" font-weight="800">“We love to <tspan fill="#f97316">explore</tspan> hidden cafés in Kyoto.”</text>
        <text x="132" y="534" fill="#475569" font-size="24">我们喜欢去探索京都藏在巷子里的咖啡馆。</text>
        <rect x="132" y="568" width="380" height="44" rx="22" fill="#e0f2fe" />
        <text x="322" y="596" text-anchor="middle" fill="#0369a1" font-size="17" font-weight="700">高频搭配：explore new ideas / explore the city</text>`
          : `<g transform="translate(84, 344)">
          <rect x="0" y="0" width="348" height="304" rx="22" fill="#ffffff" stroke="#38bdf8" stroke-width="2.5" />
          <text x="34" y="56" fill="#0284c7" font-size="14" font-family="monospace">NOUN · 人</text>
          <text x="34" y="114" fill="#0f172a" font-size="32" font-weight="900">explor<tspan fill="#f97316">er</tspan></text>
          <text x="34" y="168" fill="#475569" font-size="22">探险家；探索者</text>
          <text x="34" y="236" fill="#64748b" font-size="17">后缀 -er 表示“做某事的人”</text>

          <rect x="382" y="0" width="348" height="304" rx="22" fill="#ffffff" stroke="#f97316" stroke-width="2.5" />
          <text x="416" y="56" fill="#ea580c" font-size="14" font-family="monospace">NOUN · 行为</text>
          <text x="416" y="114" fill="#0f172a" font-size="32" font-weight="900">explor<tspan fill="#f97316">ation</tspan></text>
          <text x="416" y="168" fill="#475569" font-size="22">勘探；深度探索</text>
          <text x="416" y="236" fill="#64748b" font-size="17">space exploration 太空探索</text>

          <rect x="764" y="0" width="348" height="304" rx="22" fill="#ffffff" stroke="#10b981" stroke-width="2.5" />
          <text x="798" y="56" fill="#059669" font-size="14" font-family="monospace">ADJ · 形容词</text>
          <text x="798" y="114" fill="#0f172a" font-size="32" font-weight="900">explor<tspan fill="#10b981">atory</tspan></text>
          <text x="798" y="168" fill="#475569" font-size="22">探索性的；试探的</text>
          <text x="798" y="236" fill="#64748b" font-size="17">已完成词族掌握 100% ✓</text>
        </g>`
    }
  </g>
</svg>`;
}

function renderCoffeeStage(act: 1 | 2 | 3): string {
  const rail = renderRailB(
    ['现磨布粉入滤杯', '92°C 螺旋注水萃取', '风味绽放举杯品鉴'],
    act - 1,
    '#b45309',
    false,
  );
  const title =
    act === 1
      ? '第 1 幕：中浅烘耶加雪菲现磨入 V60 滤杯，蓄势待发'
      : act === 2
        ? '第 2 幕：同一只手冲壶 92°C 螺旋注水，琥珀咖啡液缓缓滴满分享壶'
        : '第 3 幕：分享壶萃取完毕，花果香随热气升腾呈现完整风味轮';

  const liquidHeight = act === 1 ? 0 : act === 2 ? 78 : 132;
  const liquidY = 594 - liquidHeight;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes cofStream { 0% { stroke-dashoffset: 60; } 100% { stroke-dashoffset: 0; } }
    @keyframes cofSteam { 0%, 100% { transform: translateY(0); opacity: 0.4; } 50% { transform: translateY(-10px); opacity: 0.9; } }
    .water-jet { stroke-dasharray: 10 8; animation: cofStream 0.8s linear infinite; }
    .steam { animation: cofSteam 2.4s ease-in-out infinite; }
  </style>
  <rect width="1280" height="720" fill="#fbf5ec" />
  ${rail}
  <text x="84" y="124" fill="#3b2313" font-size="33" font-weight="900">${title}</text>

  <g transform="translate(180, 0)">
    <polygon points="150,260 350,260 286,390 214,390" fill="#fef3c7" stroke="#78350f" stroke-width="4" stroke-linejoin="round" />
    <polygon points="184,328 316,328 286,390 214,390" fill="#78350f" />
    <path d="M 164 416 L 336 416 L 368 594 L 132 594 Z" fill="rgba(255,255,255,0.65)" stroke="#78350f" stroke-width="4" stroke-linejoin="round" />
    ${
      liquidHeight > 0
        ? `<rect x="148" y="${liquidY}" width="204" height="${liquidHeight}" rx="8" fill="#92400e" opacity="0.88" />`
        : ''
    }
    ${
      act === 2
        ? `<path class="water-jet" d="M 380 202 Q 286 210 250 326" fill="none" stroke="#38bdf8" stroke-width="5" stroke-linecap="round" />
        <line class="water-jet" x1="250" y1="392" x2="250" y2="${liquidY}" stroke="#b45309" stroke-width="5" />`
        : ''
    }
    ${
      act === 3
        ? `<g class="steam" stroke="#b45309" stroke-width="3.5" fill="none" stroke-linecap="round">
        <path d="M 210 236 Q 196 206 214 182" />
        <path d="M 250 228 Q 236 196 254 170" />
        <path d="M 290 236 Q 276 206 294 182" />
      </g>`
        : ''
    }
  </g>

  <g transform="translate(656, 206)">
    <rect x="0" y="0" width="540" height="410" rx="24" fill="#ffffff" stroke="#d6bc9c" stroke-width="2.5" />
    <text x="36" y="54" fill="#b45309" font-size="14" font-family="monospace" font-weight="700">POUR-OVER RECIPE · STEP 0${act}</text>
    <text x="36" y="106" fill="#3b2313" font-size="28" font-weight="900">${
      act === 1
        ? '粉水比 1 : 15 · 中细研磨'
        : act === 2
          ? '分段注水 · 闷蒸 30 秒排气'
          : '风味图谱 · 完美萃取 225ml'
    }</text>
    <rect x="36" y="144" width="468" height="68" rx="14" fill="${act >= 1 ? '#fef3c7' : '#f5f5f4'}" stroke="#d97706" />
    <text x="60" y="186" fill="#78350f" font-size="20" font-weight="700">✓ 15g 埃塞俄比亚日晒豆现磨入杯</text>
    <rect x="36" y="230" width="468" height="68" rx="14" fill="${act >= 2 ? '#e0f2fe' : '#f5f5f4'}" stroke="${act >= 2 ? '#0284c7' : '#d6d3d1'}" />
    <text x="60" y="272" fill="${act >= 2 ? '#0369a1' : '#a8a29e'}" font-size="20" font-weight="700">${act >= 2 ? '✓ 92°C 螺旋注水 225g（总时 2分10秒）' : '○ 等待 92°C 热水螺旋注水...'}</text>
    <rect x="36" y="316" width="468" height="68" rx="14" fill="${act === 3 ? '#dcfce7' : '#f5f5f4'}" stroke="${act === 3 ? '#16a34a' : '#d6d3d1'}" />
    <text x="60" y="358" fill="${act === 3 ? '#15803d' : '#a8a29e'}" font-size="20" font-weight="700">${act === 3 ? '✓ 柑橘酸质 · 茉莉花香 · 焦糖甜感' : '○ 等待萃取完成释放香气...'}</text>
  </g>
</svg>`;
}

export const VIDEO_BATCH_B_TEMPLATES: IShowcaseTemplate[] = [
  {
    id: 'case-investigation-dossier',
    title: '案件侦查：深夜异常流量追踪实录',
    description: '3 幕同一证据墙连续破案：网关红灯告警 → 红线串起跳板与肉鸡 → WAF 封禁结案盖章。',
    prompt:
      '用 3 幕同一块侦查证据墙动画讲述深夜异常流量破案过程：第 1 幕核心网关亮起红灯与 18,400 req/s 告警；第 2 幕在同一墙面上用红线串联境外跳板与肉鸡集群；第 3 幕原位下发 WAF 拦截恢复正常并盖上 CASE CLOSED 绿章。',
    category: 'tech',
    mode: 'video',
    aspectRatio: '16:9',
    background: 'midnight',
    stylePreset: 'editorial-diagram',
    tags: ['多场景解说', '案件侦查', '连续叙事'],
    scenes: [
      {
        id: 'scene-case-1',
        title: '01 · 02:14 网关突现异常洪峰',
        durationMs: 4400,
        transition: 'fade',
        subtitle:
          '第 1 幕：凌晨两点核心支付网关突遭 18,400 QPS 异常洪峰，侦查墙锁定第一条指纹线索。',
        stylePreset: 'editorial-diagram',
        svgMarkup: renderCaseDossierStage(1),
      },
      {
        id: 'scene-case-2',
        title: '02 · 红线反查锁定跳板与肉鸡群',
        durationMs: 4400,
        transition: 'fade',
        subtitle:
          '第 2 幕：顺着同一张证据墙红线向右侧溯源，迅速揪出 64 个跳板与 1,280 台僵尸主机。',
        stylePreset: 'editorial-diagram',
        svgMarkup: renderCaseDossierStage(2),
      },
      {
        id: 'scene-case-3',
        title: '03 · 精准封禁与结案盖章',
        durationMs: 4400,
        transition: 'fade',
        subtitle: '第 3 幕：在链路下游精准下发拦截策略，网关流量瞬间恢复常态，正式结案。',
        stylePreset: 'editorial-diagram',
        svgMarkup: renderCaseDossierStage(3),
      },
    ],
  },
  {
    id: 'stickman-compound-interest',
    title: '火柴人故事：复利效应的神奇拐点',
    description: '3 幕同一张曲线图连续攀登：火柴人从第 5 年蓄力 → 第 15 年拐点 → 第 30 年登顶。',
    prompt:
      '用 3 幕火柴人手绘动画在同一个坐标系里连续演绎复利效应：第 1 幕火柴人在第 5 年平缓区推着小资产前进；第 2 幕同一条橙色复利曲线延伸到第 15 年拐点并拉开线性差距；第 3 幕火柴人沿曲线冲上第 30 年 122 万顶峰。',
    category: 'edu',
    mode: 'video',
    aspectRatio: '16:9',
    background: 'light-paper',
    stylePreset: 'marker-sketch',
    tags: ['多场景解说', '火柴人故事', '递进曲线'],
    scenes: [
      {
        id: 'scene-stk-1',
        title: '01 · 前 5 年平缓蓄力期',
        durationMs: 4400,
        transition: 'fade',
        subtitle: '第 1 幕：复利的前五年最考验耐心，橙色曲线几乎与灰色死工资重合，看不出差距。',
        stylePreset: 'marker-sketch',
        svgMarkup: renderStickmanCompoundStage(1),
      },
      {
        id: 'scene-stk-2',
        title: '02 · 第 15 年迎来复利拐点',
        durationMs: 4400,
        transition: 'fade',
        subtitle: '第 2 幕：同一条曲线坚持到第 15 年，滚雪球效应发力，火柴人明显甩开线性收入线。',
        stylePreset: 'marker-sketch',
        svgMarkup: renderStickmanCompoundStage(2),
      },
      {
        id: 'scene-stk-3',
        title: '03 · 第 30 年登顶 3.4 倍跃升',
        durationMs: 4400,
        transition: 'fade',
        subtitle:
          '第 3 幕：走到第 30 年，同一条复利曲线冲上 122 万高点，以 3.4 倍优势完胜线性积累。',
        stylePreset: 'marker-sketch',
        svgMarkup: renderStickmanCompoundStage(3),
      },
    ],
  },
  {
    id: 'english-vocab-story-video',
    title: '英语趣味动画：高频词自然拼读课堂',
    description: '3 幕同一单词卡层层递进：EX+PLORE 音节拆解 → 场景例句应用 → 3 个同根词族拓展。',
    prompt:
      '用 3 幕清新英语教学卡片递进动画讲解高频词 explore：顶部固定 EX + PLORE 词根发音卡，第 1 幕拆解重音节奏；第 2 幕展开京都咖啡馆真实场景例句；第 3 幕延伸出 explorer / exploration / exploratory 词族矩阵。',
    category: 'edu',
    mode: 'video',
    aspectRatio: '16:9',
    background: 'light-paper',
    stylePreset: 'comic-motion',
    tags: ['多场景解说', '英语课堂', '自然拼读'],
    scenes: [
      {
        id: 'scene-eng-1',
        title: '01 · 词根与音节重音拆解',
        durationMs: 4400,
        transition: 'fade',
        subtitle: '第 1 幕：先把 explore 拆成 ex-（向外）和 plore（探寻），读准重音一秒记住拼写。',
        stylePreset: 'comic-motion',
        svgMarkup: renderEnglishPhonicsStage(1),
      },
      {
        id: 'scene-eng-2',
        title: '02 · 带入高频真实语境例句',
        durationMs: 4400,
        transition: 'fade',
        subtitle: '第 2 幕：保留顶部词根卡，直接把 explore 放进旅行日常例句中加深语感记忆。',
        stylePreset: 'comic-motion',
        svgMarkup: renderEnglishPhonicsStage(2),
      },
      {
        id: 'scene-eng-3',
        title: '03 · 一词带出完整派生词族',
        durationMs: 4400,
        transition: 'fade',
        subtitle: '第 3 幕：从同一词根延伸出 explorer、exploration、exploratory，效率翻倍。',
        stylePreset: 'comic-motion',
        svgMarkup: renderEnglishPhonicsStage(3),
      },
    ],
  },
  {
    id: 'hand-drawn-coffee-journey',
    title: '手绘讲故事：一杯精品手冲咖啡的诞生',
    description:
      '3 幕同一只 V60 滤杯与分享壶连续冲煮：现磨布粉 → 92°C 注水液面上升 → 热气释放风味。',
    prompt:
      '用 3 幕暖调手绘动画在同一只 V60 滤杯与玻璃分享壶上连续呈现手冲咖啡全过程：第 1 幕现磨咖啡粉落入滤杯、分享壶为空；第 2 幕 92°C 热水螺旋注入，咖啡液滴落使分享壶液面上升；第 3 幕萃取完成液面满格，袅袅热气带出柑橘茉莉风味清单。',
    category: 'brand',
    mode: 'video',
    aspectRatio: '16:9',
    background: 'light-paper',
    stylePreset: 'marker-sketch',
    tags: ['多场景解说', '手绘故事', '连续过程'],
    scenes: [
      {
        id: 'scene-cof-1',
        title: '01 · 现磨耶加雪菲布粉入杯',
        durationMs: 4400,
        transition: 'fade',
        subtitle: '第 1 幕：15 克中浅烘咖啡豆现磨倒入 V60 滤杯，右侧清单点亮第一步准备工作。',
        stylePreset: 'marker-sketch',
        svgMarkup: renderCoffeeStage(1),
      },
      {
        id: 'scene-cof-2',
        title: '02 · 92°C 螺旋注水与液面萃取',
        durationMs: 4400,
        transition: 'fade',
        subtitle: '第 2 幕：同一只滤杯迎入 92°C 细水流，琥珀色咖啡液滴入分享壶、液面稳步上升。',
        stylePreset: 'marker-sketch',
        svgMarkup: renderCoffeeStage(2),
      },
      {
        id: 'scene-cof-3',
        title: '03 · 萃取完毕与风味香气绽放',
        durationMs: 4400,
        transition: 'fade',
        subtitle: '第 3 幕：225ml 分享壶萃取满格，柑橘、茉莉与焦糖尾韵随热气完整释放。',
        stylePreset: 'marker-sketch',
        svgMarkup: renderCoffeeStage(3),
      },
    ],
  },
];
