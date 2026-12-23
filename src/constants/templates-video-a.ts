import type { IShowcaseTemplate } from '@/types/animation';

function renderProgressRail(
  steps: string[],
  activeIndex: number,
  accentColor: string,
  darkTheme = true,
): string {
  const totalWidth = 1112;
  const stepWidth = totalWidth / steps.length;
  const trackBg = darkTheme ? 'rgba(255,255,255,0.08)' : 'rgba(92,54,24,0.12)';
  const mutedText = darkTheme ? '#64748b' : '#8b6f52';
  const activeText = darkTheme ? '#f8fafc' : '#3b2313';
  const doneText = darkTheme ? '#6ee7b7' : '#15803d';

  const items = steps
    .map((label, idx) => {
      const x = 84 + idx * stepWidth;
      const isDone = idx < activeIndex;
      const isActive = idx === activeIndex;
      const fill = isActive ? accentColor : isDone ? '#10b981' : trackBg;
      const textFill = isActive ? activeText : isDone ? doneText : mutedText;
      const prefix = isDone ? '✓ ' : `0${idx + 1} · `;
      return `<g>
        <rect x="${x}" y="42" width="${Math.round(stepWidth - 14)}" height="6" rx="3" fill="${fill}" />
        <text x="${x}" y="70" fill="${textFill}" font-size="13" font-family="monospace" font-weight="${isActive ? '800' : '600'}">${prefix}${label}</text>
      </g>`;
    })
    .join('\n  ');

  return `<g>${items}</g>`;
}

function renderKvCacheStage(act: 1 | 2 | 3): string {
  const rail = renderProgressRail(
    ['无缓存重复重算', '显存驻留增量追加', '流式命中 6.4× 加速'],
    act - 1,
    '#f97316',
  );
  const title =
    act === 1
      ? '第 1 幕：无 KV Cache 时，每生成新词都在重算历史矩阵'
      : act === 2
        ? '第 2 幕：锁定历史 K/V 显存槽，新词仅增量追加单列'
        : '第 3 幕：连续命中缓存槽，解码吞吐跃升 6.4 倍';

  const slotColor = act === 1 ? '#f43f5e' : '#22d3ee';
  const slotFill = act === 1 ? 'rgba(244,63,94,0.2)' : 'rgba(34,211,238,0.16)';
  const slotBadge = act === 1 ? '重算 ✕' : 'CACHED ✓';
  const meterWidth = act === 1 ? 150 : act === 2 ? 520 : 960;
  const meterColor = act === 1 ? '#f43f5e' : act === 2 ? '#f97316' : '#10b981';
  const meterLabel =
    act === 1
      ? '28 tok/s · O(N²) 算力阻塞'
      : act === 2
        ? '112 tok/s · 历史 K/V 已复用'
        : '180 tok/s · 6.4× 满速流式输出';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes kvPulse { 0%, 100% { opacity: 0.65; } 50% { opacity: 1; } }
    @keyframes kvAppend { 0% { opacity: 0.25; transform: translateX(24px); } 100% { opacity: 1; transform: translateX(0); } }
    @keyframes kvBar { 0% { transform: scaleX(0.35); } 100% { transform: scaleX(1); } }
    @keyframes kvFlow { 0% { stroke-dashoffset: 100; } 100% { stroke-dashoffset: 0; } }
    .kv-hot { animation: kvPulse 1.3s ease-in-out infinite; }
    .kv-new { animation: kvAppend 0.75s 0.15s cubic-bezier(0.22, 1, 0.36, 1) both; }
    .kv-meter { transform-box: fill-box; transform-origin: left center; animation: kvBar 0.9s ease-out both; }
    .kv-wire { stroke-dasharray: 12 8; animation: kvFlow 1s linear infinite; }
  </style>
  <rect width="1280" height="720" fill="#090b10" />
  ${rail}
  <text x="84" y="124" fill="#f8fafc" font-size="34" font-weight="900">${title}</text>
  <rect x="84" y="160" width="1112" height="366" rx="22" fill="#121722" stroke="rgba(255,255,255,0.12)" stroke-width="1.5" />
  <text x="118" y="198" fill="#94a3b8" font-size="14" font-family="monospace">GPU HBM · SHARED ATTENTION KV MEMORY GRID</text>
  <g transform="translate(118, 224)">
    <rect class="${act === 1 ? 'kv-hot' : ''}" x="0" y="0" width="164" height="120" rx="14" fill="${slotFill}" stroke="${slotColor}" stroke-width="2" />
    <text x="82" y="54" text-anchor="middle" fill="#f8fafc" font-size="22" font-weight="800">K₁ / V₁</text>
    <text x="82" y="88" text-anchor="middle" fill="${slotColor}" font-size="14" font-family="monospace">${slotBadge}</text>

    <rect class="${act === 1 ? 'kv-hot' : ''}" x="184" y="0" width="164" height="120" rx="14" fill="${slotFill}" stroke="${slotColor}" stroke-width="2" />
    <text x="266" y="54" text-anchor="middle" fill="#f8fafc" font-size="22" font-weight="800">K₂ / V₂</text>
    <text x="266" y="88" text-anchor="middle" fill="${slotColor}" font-size="14" font-family="monospace">${slotBadge}</text>

    <rect class="${act === 1 ? 'kv-new' : ''}" x="368" y="0" width="164" height="120" rx="14" fill="${act === 1 ? 'rgba(249,115,22,0.22)' : slotFill}" stroke="${act === 1 ? '#f97316' : slotColor}" stroke-width="2" />
    <text x="450" y="54" text-anchor="middle" fill="#f8fafc" font-size="22" font-weight="800">K₃ / V₃</text>
    <text x="450" y="88" text-anchor="middle" fill="${act === 1 ? '#fed7aa' : slotColor}" font-size="14" font-family="monospace">${act === 1 ? '当前 T₃' : 'CACHED ✓'}</text>

    ${
      act >= 2
        ? `<g class="${act === 2 ? 'kv-new' : ''}">
      <rect x="552" y="0" width="164" height="120" rx="14" fill="${act === 2 ? 'rgba(249,115,22,0.22)' : 'rgba(16,185,129,0.18)'}" stroke="${act === 2 ? '#f97316' : '#10b981'}" stroke-width="2.5" />
      <text x="634" y="54" text-anchor="middle" fill="#f8fafc" font-size="22" font-weight="800">+ K₄ / V₄</text>
      <text x="634" y="88" text-anchor="middle" fill="${act === 2 ? '#fed7aa' : '#6ee7b7'}" font-size="14" font-family="monospace">${act === 2 ? '仅算单列 ✓' : 'CACHED ✓'}</text>
    </g>`
        : `<rect x="552" y="0" width="164" height="120" rx="14" fill="rgba(255,255,255,0.03)" stroke="#334155" stroke-dasharray="6 6" />
      <text x="634" y="66" text-anchor="middle" fill="#475569" font-size="16" font-family="monospace">待生成 T₄</text>`
    }

    ${
      act === 3
        ? `<g class="kv-new">
      <rect x="736" y="0" width="144" height="120" rx="14" fill="rgba(16,185,129,0.22)" stroke="#10b981" stroke-width="2.5" />
      <text x="808" y="54" text-anchor="middle" fill="#f8fafc" font-size="21" font-weight="800">+ K₅/V₅</text>
      <text x="808" y="88" text-anchor="middle" fill="#6ee7b7" font-size="13" font-family="monospace">HIT 100%</text>
      <rect x="896" y="0" width="148" height="120" rx="14" fill="rgba(249,115,22,0.25)" stroke="#f97316" stroke-width="2.5" />
      <text x="970" y="54" text-anchor="middle" fill="#f8fafc" font-size="21" font-weight="800">+ K₆/V₆</text>
      <text x="970" y="88" text-anchor="middle" fill="#fed7aa" font-size="13" font-family="monospace">STREAM ⚡</text>
    </g>`
        : `<rect x="736" y="0" width="308" height="120" rx="14" fill="rgba(255,255,255,0.03)" stroke="#334155" stroke-dasharray="6 6" />
      <text x="890" y="66" text-anchor="middle" fill="#475569" font-size="16" font-family="monospace">后续流式 Token 预留显存槽</text>`
    }
  </g>
  <path class="kv-wire" d="M 118 398 L 1162 398" stroke="${meterColor}" stroke-width="3" fill="none" />
  <rect x="118" y="424" width="1044" height="76" rx="14" fill="#182030" stroke="${meterColor}" stroke-width="1.5" />
  <text x="148" y="458" fill="#cbd5e1" font-size="15" font-family="monospace">DECODE STREAM STATUS</text>
  <text x="148" y="486" fill="#f8fafc" font-size="20" font-weight="700">${
    act === 1
      ? '“人工” → “智能” → “正在”  （每多 1 词，左侧红色格子全部被迫重算）'
      : act === 2
        ? '“人工” “智能” “正在” [已锁入 HBM] → 仅计算 “重塑” 并拼入第 4 槽'
        : '“人工智能正在重塑矢量动画！”  （连续 O(1) 增量追加，延迟稳定如直线）'
  }</text>
  <g transform="translate(84, 558)">
    <rect x="0" y="0" width="1112" height="114" rx="18" fill="#121722" stroke="rgba(255,255,255,0.1)" />
    <text x="34" y="42" fill="#94a3b8" font-size="14" font-family="monospace">REALTIME THROUGHPUT GAUGE</text>
    <text x="1078" y="42" text-anchor="end" fill="${meterColor}" font-size="22" font-family="monospace" font-weight="900">${meterLabel}</text>
    <rect x="34" y="60" width="1044" height="28" rx="14" fill="#1e293b" />
    <rect class="kv-meter" x="34" y="60" width="${meterWidth}" height="28" rx="14" fill="${meterColor}" />
  </g>
</svg>`;
}

function renderMcpStage(act: 1 | 2 | 3): string {
  const rail = renderProgressRail(
    ['M×N 碎片化网状连接', '引入 MCP 统一总线', '三大原语实时闭环'],
    act - 1,
    '#38bdf8',
  );
  const title =
    act === 1
      ? '第 1 幕：无标准协议时，3 个应用 × 3 个数据源形成 9 条胶水连线'
      : act === 2
        ? '第 2 幕：在原拓扑中央插入 MCP 总线，瞬间收敛为 3 + 3 标准接口'
        : '第 3 幕：经由同一条 MCP 总线，实时完成安全鉴权与工具调用闭环';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes mcpPulse { 0%, 100% { opacity: 0.45; } 50% { opacity: 1; } }
    @keyframes mcpFlow { 0% { stroke-dashoffset: 100; } 100% { stroke-dashoffset: 0; } }
    @keyframes mcpPop { 0% { opacity: 0.2; transform: scale(0.92); } 100% { opacity: 1; transform: scale(1); } }
    .tangle { animation: mcpPulse 1.8s ease-in-out infinite; }
    .bus-flow { stroke-dasharray: 12 8; animation: mcpFlow 1.1s linear infinite; }
    .hub-pop { transform-box: fill-box; transform-origin: center; animation: mcpPop 0.7s ease-out both; }
  </style>
  <rect width="1280" height="720" fill="#090d16" />
  ${rail}
  <text x="84" y="124" fill="#f8fafc" font-size="34" font-weight="900">${title}</text>
  ${
    act === 1
      ? `<g class="tangle" stroke="#f43f5e" stroke-width="2.5" fill="none">
      <line x1="330" y1="244" x2="950" y2="244" /><line x1="330" y1="244" x2="950" y2="394" /><line x1="330" y1="244" x2="950" y2="544" />
      <line x1="330" y1="394" x2="950" y2="244" /><line x1="330" y1="394" x2="950" y2="394" /><line x1="330" y1="394" x2="950" y2="544" />
      <line x1="330" y1="544" x2="950" y2="244" /><line x1="330" y1="544" x2="950" y2="394" /><line x1="330" y1="544" x2="950" y2="544" />
    </g>
    <rect x="490" y="346" width="300" height="96" rx="16" fill="rgba(244,63,94,0.18)" stroke="#f43f5e" stroke-width="2" />
    <text x="640" y="388" text-anchor="middle" fill="#fda4af" font-size="24" font-weight="900">M × N = 9 套适配</text>
    <text x="640" y="420" text-anchor="middle" fill="#fecdd3" font-size="15">接口变更即牵一发动全身</text>`
      : `<g class="bus-flow" stroke="${act === 2 ? '#38bdf8' : '#10b981'}" stroke-width="3.5" fill="none">
      <line x1="330" y1="244" x2="500" y2="394" /><line x1="330" y1="394" x2="500" y2="394" /><line x1="330" y1="544" x2="500" y2="394" />
      <line x1="780" y1="394" x2="950" y2="244" /><line x1="780" y1="394" x2="950" y2="394" /><line x1="780" y1="394" x2="950" y2="544" />
    </g>
    <g class="hub-pop">
      <rect x="500" y="218" width="280" height="352" rx="26" fill="${act === 2 ? 'rgba(249,115,22,0.14)' : 'rgba(16,185,129,0.14)'}" stroke="${act === 2 ? '#f97316' : '#10b981'}" stroke-width="3" />
      <text x="640" y="266" text-anchor="middle" fill="${act === 2 ? '#fb923c' : '#6ee7b7'}" font-size="14" font-family="monospace" font-weight="700">${act === 2 ? 'M + N STANDARD BUS' : 'LIVE JSON-RPC 2.0'}</text>
      <text x="640" y="320" text-anchor="middle" fill="#f8fafc" font-size="42" font-weight="900">MCP</text>
      <rect x="530" y="352" width="220" height="46" rx="10" fill="${act === 3 ? 'rgba(56,189,248,0.22)' : '#1e293b'}" stroke="#38bdf8" />
      <text x="640" y="381" text-anchor="middle" fill="#bae6fd" font-size="16" font-weight="700">Resources 只读上下文</text>
      <rect x="530" y="414" width="220" height="46" rx="10" fill="${act === 3 ? 'rgba(249,115,22,0.22)' : '#1e293b'}" stroke="#f97316" />
      <text x="640" y="443" text-anchor="middle" fill="#fed7aa" font-size="16" font-weight="700">Tools 受控工具执行</text>
      <rect x="530" y="476" width="220" height="46" rx="10" fill="${act === 3 ? 'rgba(16,185,129,0.22)' : '#1e293b'}" stroke="#10b981" />
      <text x="640" y="505" text-anchor="middle" fill="#a7f3d0" font-size="16" font-weight="700">Prompts 标准工作流</text>
    </g>`
  }
  <g fill="#131c2e" stroke="#38bdf8" stroke-width="2">
    <rect x="84" y="198" width="246" height="92" rx="16" />
    <rect x="84" y="348" width="246" height="92" rx="16" />
    <rect x="84" y="498" width="246" height="92" rx="16" />
  </g>
  <g fill="#f8fafc" font-size="21" font-weight="700" text-anchor="middle">
    <text x="207" y="252">IDE 编程助手</text>
    <text x="207" y="402">桌面 AI 聊天</text>
    <text x="207" y="552">企业级 Agent</text>
  </g>
  <g fill="#131c2e" stroke="${act === 1 ? '#f97316' : '#10b981'}" stroke-width="2">
    <rect x="950" y="198" width="246" height="92" rx="16" />
    <rect x="950" y="348" width="246" height="92" rx="16" />
    <rect x="950" y="498" width="246" height="92" rx="16" />
  </g>
  <g fill="#f8fafc" font-size="21" font-weight="700" text-anchor="middle">
    <text x="1073" y="252">GitHub 代码库</text>
    <text x="1073" y="402">PostgreSQL 库</text>
    <text x="1073" y="552">文档与日历</text>
  </g>
  <text x="640" y="656" text-anchor="middle" fill="#94a3b8" font-size="18">${
    act === 1
      ? '新增 1 个模型就要重写 3 套插件 → 维护成本随生态呈平方级爆炸'
      : act === 2
        ? '两侧各只需实现一次 MCP 协议，所有 Host 与 Server 即插即用'
        : '用户在 Host 端一键授权审批 → 工具返回结构化结果 → 模型精准作答 ✓'
  }</text>
</svg>`;
}

function renderK8sClusterStage(act: 1 | 2 | 3): string {
  const rail = renderProgressRail(
    ['声明期望 replicas=3', 'Scheduler 均衡调度', '节点宕机自动迁移自愈'],
    act - 1,
    '#38bdf8',
  );
  const title =
    act === 1
      ? '第 1 幕：向 Control Plane 写入 replicas=3，集群当前 0/3 待调度'
      : act === 2
        ? '第 2 幕：Scheduler 按节点打分将 3 个 Pod 均衡放置到 3 台主机'
        : '第 3 幕：Node-02 意外宕机，控制器瞬间在 Node-03 拉起替身完成自愈';

  const statusText =
    act === 1 ? 'DESIRED: 3 · READY: 0' : act === 2 ? 'DESIRED: 3 · READY: 3 ✓' : 'HEALED: 3 / 3 ✓';
  const statusColor = act === 1 ? '#f97316' : '#10b981';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes k8sFlow { 0% { stroke-dashoffset: 100; } 100% { stroke-dashoffset: 0; } }
    @keyframes k8sPop { 0% { opacity: 0.25; transform: translateY(-16px); } 100% { opacity: 1; transform: translateY(0); } }
    .k8s-wire { stroke-dasharray: 12 8; animation: k8sFlow 1.1s linear infinite; }
    .pod-drop { animation: k8sPop 0.7s 0.2s cubic-bezier(0.22, 1, 0.36, 1) both; }
  </style>
  <rect width="1280" height="720" fill="#090b10" />
  ${rail}
  <text x="84" y="124" fill="#f8fafc" font-size="34" font-weight="900">${title}</text>
  <rect x="84" y="156" width="1112" height="106" rx="18" fill="#141a26" stroke="#38bdf8" stroke-width="2" />
  <text x="116" y="196" fill="#7dd3fc" font-size="14" font-family="monospace" font-weight="700">CONTROL PLANE · API SERVER + ETCD + CONTROLLER</text>
  <text x="116" y="236" fill="#f8fafc" font-size="22" font-weight="700">Deployment: api-service (replicas: 3)</text>
  <rect x="880" y="182" width="284" height="54" rx="12" fill="rgba(16,185,129,0.12)" stroke="${statusColor}" stroke-width="2" />
  <text x="1022" y="216" text-anchor="middle" fill="${statusColor}" font-size="18" font-family="monospace" font-weight="800">${statusText}</text>

  ${
    act === 2
      ? `<g class="k8s-wire" stroke="#38bdf8" stroke-width="3" fill="none">
      <line x1="258" y1="262" x2="258" y2="334" /><line x1="640" y1="262" x2="640" y2="334" /><line x1="1022" y1="262" x2="1022" y2="334" />
    </g>`
      : act === 3
        ? '<path class="k8s-wire" d="M 640 468 C 760 280, 900 280, 1022 520" stroke="#10b981" stroke-width="4" fill="none" />'
        : ''
  }

  <g transform="translate(84, 334)">
    <rect x="0" y="0" width="348" height="330" rx="20" fill="#141821" stroke="${act >= 2 ? '#10b981' : '#334155'}" stroke-width="2" />
    <text x="28" y="44" fill="#6ee7b7" font-size="15" font-family="monospace">NODE-01 · SCORE 96</text>
    ${
      act >= 2
        ? `<g class="${act === 2 ? 'pod-drop' : ''}">
      <rect x="28" y="84" width="292" height="92" rx="14" fill="rgba(16,185,129,0.16)" stroke="#10b981" stroke-width="2" />
      <text x="174" y="138" text-anchor="middle" fill="#f8fafc" font-size="22" font-weight="800">Pod-A · Running ✓</text>
    </g>`
        : `<rect x="28" y="84" width="292" height="92" rx="14" fill="none" stroke="#334155" stroke-dasharray="8 6" />
      <text x="174" y="138" text-anchor="middle" fill="#64748b" font-size="18">空闲等待调度</text>`
    }

    <rect x="382" y="0" width="348" height="330" rx="20" fill="${act === 3 ? 'rgba(244,63,94,0.1)' : '#141821'}" stroke="${act === 3 ? '#f43f5e' : act === 2 ? '#38bdf8' : '#334155'}" stroke-width="2.5" stroke-dasharray="${act === 3 ? '10 8' : 'none'}" />
    <text x="410" y="44" fill="${act === 3 ? '#fda4af' : '#7dd3fc'}" font-size="15" font-family="monospace">${act === 3 ? 'NODE-02 · OFFLINE ✕' : 'NODE-02 · SCORE 92'}</text>
    ${
      act === 1
        ? `<rect x="410" y="84" width="292" height="92" rx="14" fill="none" stroke="#334155" stroke-dasharray="8 6" />
      <text x="556" y="138" text-anchor="middle" fill="#64748b" font-size="18">空闲等待调度</text>`
        : act === 2
          ? `<g class="pod-drop">
      <rect x="410" y="84" width="292" height="92" rx="14" fill="rgba(56,189,248,0.16)" stroke="#38bdf8" stroke-width="2" />
      <text x="556" y="138" text-anchor="middle" fill="#f8fafc" font-size="22" font-weight="800">Pod-B · Running ✓</text>
    </g>`
          : `<rect x="410" y="84" width="292" height="92" rx="14" fill="rgba(244,63,94,0.22)" stroke="#f43f5e" stroke-width="2" />
      <text x="556" y="138" text-anchor="middle" fill="#fda4af" font-size="22" font-weight="900">Pod-B 失联 · 正在迁移 →</text>`
    }

    <rect x="764" y="0" width="348" height="330" rx="20" fill="#141821" stroke="${act >= 2 ? '#f97316' : '#334155'}" stroke-width="2" />
    <text x="792" y="44" fill="#fb923c" font-size="15" font-family="monospace">${act === 3 ? 'NODE-03 · AUTO HEAL' : 'NODE-03 · SCORE 94'}</text>
    ${
      act >= 2
        ? `<g class="${act === 2 ? 'pod-drop' : ''}">
      <rect x="792" y="84" width="292" height="92" rx="14" fill="rgba(249,115,22,0.16)" stroke="#f97316" stroke-width="2" />
      <text x="938" y="138" text-anchor="middle" fill="#f8fafc" font-size="22" font-weight="800">Pod-C · Running ✓</text>
    </g>`
        : `<rect x="792" y="84" width="292" height="92" rx="14" fill="none" stroke="#334155" stroke-dasharray="8 6" />
      <text x="938" y="138" text-anchor="middle" fill="#64748b" font-size="18">空闲等待调度</text>`
    }
    ${
      act === 3
        ? `<g class="pod-drop">
      <rect x="792" y="198" width="292" height="92" rx="14" fill="rgba(16,185,129,0.24)" stroke="#10b981" stroke-width="2.5" />
      <text x="938" y="252" text-anchor="middle" fill="#6ee7b7" font-size="22" font-weight="900">+ Pod-B' 接管上线 ✓</text>
    </g>`
        : ''
    }
  </g>
</svg>`;
}

function renderCdnStage(act: 1 | 2 | 3): string {
  const rail = renderProgressRail(
    ['跨洋直连源站 320ms', 'Anycast 就近边缘接入', '96% 边缘命中 18ms 秒开'],
    act - 1,
    '#10b981',
  );
  const title =
    act === 1
      ? '第 1 幕：未启用 CDN 时，用户请求被迫绕过边缘跨洋直连源站'
      : act === 2
        ? '第 2 幕：同一条链路上激活边缘 POP 节点，Anycast 就近承接请求'
        : '第 3 幕：热点资源常驻边缘缓存，96% 请求 18ms 直接返回';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes cdnFlow { 0% { stroke-dashoffset: 120; } 100% { stroke-dashoffset: 0; } }
    .cdn-line { stroke-dasharray: 14 10; animation: cdnFlow 1.1s linear infinite; }
  </style>
  <rect width="1280" height="720" fill="#090b10" />
  ${rail}
  <text x="84" y="124" fill="#f8fafc" font-size="34" font-weight="900">${title}</text>
  ${
    act === 1
      ? `<path class="cdn-line" d="M 224 340 Q 640 165 1056 340" fill="none" stroke="#f43f5e" stroke-width="5.5" />
      <rect x="490" y="218" width="300" height="48" rx="24" fill="rgba(244,63,94,0.22)" stroke="#f43f5e" stroke-width="2" />
      <text x="640" y="249" text-anchor="middle" fill="#fda4af" font-size="19" font-weight="800">跨洋 14 跳 · RTT 320ms</text>`
      : `<path class="cdn-line" d="M 340 410 L 500 410" stroke="#10b981" stroke-width="6" fill="none" />
      <path class="cdn-line" d="M 780 410 L 940 410" stroke="${act === 2 ? '#f59e0b' : 'rgba(148,163,184,0.35)'}" stroke-width="${act === 2 ? '4' : '2.5'}" fill="none" />
      <rect x="356" y="346" width="128" height="36" rx="18" fill="rgba(16,185,129,0.2)" stroke="#10b981" />
      <text x="420" y="370" text-anchor="middle" fill="#6ee7b7" font-size="15" font-weight="800">18 ms ⚡</text>`
  }
  <rect x="84" y="340" width="256" height="146" rx="20" fill="#141821" stroke="#38bdf8" stroke-width="2.5" />
  <text x="212" y="394" text-anchor="middle" fill="#7dd3fc" font-size="14" font-family="monospace">USER · SINGAPORE</text>
  <text x="212" y="438" text-anchor="middle" fill="#f8fafc" font-size="24" font-weight="800">终端用户</text>

  <rect x="500" y="316" width="280" height="194" rx="22" fill="${act === 1 ? '#12151c' : 'rgba(16,185,129,0.14)'}" stroke="${act === 1 ? '#334155' : '#10b981'}" stroke-width="${act === 1 ? '1.5' : '3'}" stroke-dasharray="${act === 1 ? '8 6' : 'none'}" />
  <text x="640" y="366" text-anchor="middle" fill="${act === 1 ? '#64748b' : '#6ee7b7'}" font-size="14" font-family="monospace">${act === 1 ? 'EDGE POP · BYPASSED' : 'EDGE POP · ACTIVE'}</text>
  <text x="640" y="416" text-anchor="middle" fill="${act === 1 ? '#64748b' : '#f8fafc'}" font-size="26" font-weight="900">本地边缘节点</text>
  <text x="640" y="464" text-anchor="middle" fill="${act === 1 ? '#475569' : '#34d399'}" font-size="17" font-weight="700">${act === 1 ? '未接入加速' : act === 2 ? '首次回源并写入缓存' : 'CACHE HIT 96% ✓'}</text>

  <rect x="940" y="340" width="256" height="146" rx="20" fill="#141821" stroke="${act === 1 ? '#f43f5e' : '#475569'}" stroke-width="2" />
  <text x="1068" y="394" text-anchor="middle" fill="${act === 1 ? '#fda4af' : '#94a3b8'}" font-size="14" font-family="monospace">ORIGIN · US-EAST</text>
  <text x="1068" y="438" text-anchor="middle" fill="#f8fafc" font-size="24" font-weight="800">中心源站</text>

  <rect x="84" y="556" width="1112" height="106" rx="18" fill="#141821" stroke="rgba(255,255,255,0.1)" />
  <text x="124" y="616" fill="${act === 1 ? '#fda4af' : '#6ee7b7'}" font-size="22" font-weight="800">${
    act === 1
      ? '当前指标：延迟 320ms ｜ 源站承压 100% ｜ 跨洋丢包率高'
      : act === 2
        ? '当前指标：边缘接入成功 ｜ 首次回源预热完成 ｜ 后续请求就近响应'
        : '最终收益：延迟 320ms → 18ms (-94%) ｜ 源站减负 96% ｜ 全球 300+ 节点同步'
  }</text>
</svg>`;
}

export const VIDEO_BATCH_A_TEMPLATES: IShowcaseTemplate[] = [
  {
    id: 'kv-cache-inference-video',
    title: 'LLM 推理加速：KV Cache 显存复用解说',
    description:
      '3 幕连贯递进架构解说：同一显存网格从重复重算 → 锁定增量追加 → 6.4× 满速流式输出。',
    prompt:
      '用 3 幕连贯递进的科技博主风格动画讲解 LLM 推理 KV Cache：全程保持同一块 GPU HBM 显存网格和底部吞吐仪表盘，第 1 幕展示无缓存时历史格子反复标红重算；第 2 幕将历史 K/V 锁定为青色常驻缓存并仅增量计算新 Token 单列；第 3 幕连续命中缓存流式吐字，底部吞吐条平滑拉升至 180 tok/s（6.4×）。',
    category: 'tech',
    mode: 'video',
    aspectRatio: '16:9',
    background: 'dark-grid',
    stylePreset: 'editorial-diagram',
    tags: ['多场景解说', 'KV Cache', '递进架构'],
    scenes: [
      {
        id: 'scene-kv-1',
        title: '01 · 无缓存时的重复计算瓶颈',
        durationMs: 4400,
        transition: 'fade',
        subtitle: '第 1 幕：没有 KV Cache 时，每吐出一个新词，前面的历史格子都要全部重算一遍。',
        stylePreset: 'editorial-diagram',
        svgMarkup: renderKvCacheStage(1),
      },
      {
        id: 'scene-kv-2',
        title: '02 · KV Cache 显存增量追加',
        durationMs: 4400,
        transition: 'fade',
        subtitle: '第 2 幕：同一块显存中，历史 K/V 被锁定常驻，新词只需计算自身并拼入第 4 槽。',
        stylePreset: 'editorial-diagram',
        svgMarkup: renderKvCacheStage(2),
      },
      {
        id: 'scene-kv-3',
        title: '03 · 连续命中与 6.4x 吞吐跃升',
        durationMs: 4400,
        transition: 'fade',
        subtitle: '第 3 幕：后续 Token 持续命中缓存，解码复杂度降至 O(1) 增量，吞吐飙升 6.4 倍。',
        stylePreset: 'editorial-diagram',
        svgMarkup: renderKvCacheStage(3),
      },
    ],
  },
  {
    id: 'mcp-protocol-architecture-video',
    title: 'MCP 协议：AI 连接万物的万能接口',
    description: '3 幕同构拓扑演进：从 9 条混乱胶水连线 → 中央插入 MCP 总线 → 三大原语实时闭环。',
    prompt:
      '用 3 幕同构拓扑演进动画讲解 MCP 协议：保持左右 3 个 AI Host 与 3 个数据源位置不变，第 1 幕展示 9 条红色交叉胶水连线；第 2 幕在中央插入 MCP 标准总线收敛为 3+3 接口；第 3 幕在同一总线上点亮 Resources/Tools/Prompts 三大原语完成实时调用。',
    category: 'tech',
    mode: 'video',
    aspectRatio: '16:9',
    background: 'dark-grid',
    stylePreset: 'minimal-tech',
    tags: ['多场景解说', 'MCP 协议', '拓扑演进'],
    scenes: [
      {
        id: 'scene-mcp-1',
        title: '01 · M×N 碎片化集成困境',
        durationMs: 4400,
        transition: 'fade',
        subtitle:
          '第 1 幕：没有统一协议时，3 个 AI 应用对接 3 个数据源需要维护 9 条脆弱的定制连线。',
        stylePreset: 'minimal-tech',
        svgMarkup: renderMcpStage(1),
      },
      {
        id: 'scene-mcp-2',
        title: '02 · 插入 MCP 统一总线（M+N）',
        durationMs: 4400,
        transition: 'fade',
        subtitle:
          '第 2 幕：在原有架构中央插入 MCP 总线，混乱网状连接瞬间收敛为清晰的 M+N 标准接口。',
        stylePreset: 'minimal-tech',
        svgMarkup: renderMcpStage(2),
      },
      {
        id: 'scene-mcp-3',
        title: '03 · 三大原语实时鉴权闭环',
        durationMs: 4400,
        transition: 'fade',
        subtitle:
          '第 3 幕：通过同一总线的 Resources、Tools 与 Prompts 原语，安全完成实时数据调用。',
        stylePreset: 'minimal-tech',
        svgMarkup: renderMcpStage(3),
      },
    ],
  },
  {
    id: 'k8s-pod-scheduling-video',
    title: 'Kubernetes Pod 自动调度与自愈解说',
    description: '3 幕同一集群状态机演进：空节点声明期望 → 均衡落位 3 个 Pod → 宕机自动迁移自愈。',
    prompt:
      '用 3 幕连贯状态机动画讲解 Kubernetes 调度与自愈：固定展示顶部 Control Plane 与底部 3 台 Worker 节点，第 1 幕声明 replicas=3 但节点全空；第 2 幕 Scheduler 将 Pod-A/B/C 均衡放入 3 台主机；第 3 幕 Node-02 宕机标红，Pod-B 沿弧线自动迁移至 Node-03 恢复 3/3。',
    category: 'tech',
    mode: 'video',
    aspectRatio: '16:9',
    background: 'dark-grid',
    stylePreset: 'editorial-diagram',
    tags: ['多场景解说', 'Kubernetes', '状态机演进'],
    scenes: [
      {
        id: 'scene-k8s-1',
        title: '01 · 声明式期望状态写入',
        durationMs: 4400,
        transition: 'fade',
        subtitle: '第 1 幕：向控制平面提交 replicas=3 期望状态，此时下方 3 台主机尚为空闲 0/3。',
        stylePreset: 'editorial-diagram',
        svgMarkup: renderK8sClusterStage(1),
      },
      {
        id: 'scene-k8s-2',
        title: '02 · Scheduler 均衡投放 Pod',
        durationMs: 4400,
        transition: 'fade',
        subtitle: '第 2 幕：调度器按节点评分将 Pod-A、B、C 均衡投放至 3 台主机，达成 3/3 运行。',
        stylePreset: 'editorial-diagram',
        svgMarkup: renderK8sClusterStage(2),
      },
      {
        id: 'scene-k8s-3',
        title: '03 · Node-02 宕机与自动迁移自愈',
        durationMs: 4400,
        transition: 'fade',
        subtitle:
          "第 3 幕：Node-02 突发失联，控制循环立即在 Node-03 拉起替身 Pod-B' 完成无缝自愈。",
        stylePreset: 'editorial-diagram',
        svgMarkup: renderK8sClusterStage(3),
      },
    ],
  },
  {
    id: 'cdn-edge-acceleration-video',
    title: '全球 CDN 边缘加速：毫秒级回源架构',
    description: '3 幕同一链路渐进提速：绕过边缘跨洋 320ms → 激活边缘预热 → 96% 本地 18ms 秒开。',
    prompt:
      '用 3 幕同一网络拓扑递进动画讲解 CDN 边缘加速：固定终端、边缘 POP、中心源站三节点位置，第 1 幕展示绕过灰暗边缘直连源站高达 320ms；第 2 幕激活本地边缘节点承接流量并回源预热；第 3 幕 96% 请求在边缘 18ms 直接命中返回。',
    category: 'tech',
    mode: 'video',
    aspectRatio: '16:9',
    background: 'dark-grid',
    stylePreset: 'editorial-diagram',
    tags: ['多场景解说', 'CDN 加速', '链路演进'],
    scenes: [
      {
        id: 'scene-cdn-1',
        title: '01 · 跨洋直连源站的高延迟',
        durationMs: 4400,
        transition: 'fade',
        subtitle:
          '第 1 幕：未启用 CDN 时，本地边缘节点处于灰暗旁路，请求跨洋 14 跳直连源站耗时 320ms。',
        stylePreset: 'editorial-diagram',
        svgMarkup: renderCdnStage(1),
      },
      {
        id: 'scene-cdn-2',
        title: '02 · 激活边缘 POP 就近回源',
        durationMs: 4400,
        transition: 'fade',
        subtitle: '第 2 幕：同一条链路上点亮本地边缘 POP 节点，首次请求由边缘代为回源并写入缓存。',
        stylePreset: 'editorial-diagram',
        svgMarkup: renderCdnStage(2),
      },
      {
        id: 'scene-cdn-3',
        title: '03 · 96% 缓存命中 18ms 秒开',
        durationMs: 4400,
        transition: 'fade',
        subtitle: '第 3 幕：后续 96% 请求直接在本地边缘 18ms 返回，延迟暴降 94%、源站大幅减负。',
        stylePreset: 'editorial-diagram',
        svgMarkup: renderCdnStage(3),
      },
    ],
  },
];
