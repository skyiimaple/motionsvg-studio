import type { IShowcaseTemplate } from '@/types/animation';

function renderAgentLoopStage(act: 1 | 2 | 3 | 4): string {
  const stageTitle =
    act === 1
      ? 'AI Agent 闭环 · 第 1 幕：Planner 将复杂目标拆解为 3 条并行子任务'
      : act === 2
        ? '第 2 幕：并发调用外部工具沙箱，捕获 T2 SQL 字段异常'
        : act === 3
          ? '第 3 幕：Critic 反思节点介入，自动修正 T2 并通过校验'
          : '第 4 幕：全链路汇聚写入长期记忆库，输出完整分析报告';

  const t2Color = act < 2 ? '#475569' : act === 2 ? '#ef4444' : '#10b981';
  const t2Bg = act < 2 ? '#141d2e' : act === 2 ? 'rgba(239,68,68,0.16)' : 'rgba(16,185,129,0.16)';
  const t2Text =
    act < 2 ? '待执行：SQL 聚合' : act === 2 ? '⚠ ERROR: 列名不匹配' : '✓ 自愈重跑成功';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes flowDash {
      0% { stroke-dashoffset: 60; }
      100% { stroke-dashoffset: 0; }
    }
    @keyframes warnPulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.45; }
    }
    @keyframes healArc {
      0% { stroke-dashoffset: 280; }
      100% { stroke-dashoffset: 0; }
    }
    .active-wire { stroke-dasharray: 12 8; animation: flowDash 1.1s linear infinite; }
    .warn-box { animation: warnPulse 1.1s ease-in-out infinite; }
    .heal-loop { stroke-dasharray: 280; animation: healArc 1.3s ease-out both; }
  </style>
  <rect width="1280" height="720" fill="#090d16" />

  <!-- Top Persistent 4-Act Step Progress Rail -->
  <g transform="translate(52, 38)">
    <rect x="0" y="0" width="218" height="30" rx="15" fill="rgba(99,102,241,0.2)" stroke="#818cf8" stroke-width="1.5" />
    <text x="109" y="20" text-anchor="middle" fill="#c7d2fe" font-size="13" font-family="monospace" font-weight="700">ACT 0${act} / 04 · AGENT</text>
    <g transform="translate(242, 7)">
      <circle cx="10" cy="8" r="8" fill="${act > 1 ? '#10b981' : '#6366f1'}" />
      <text x="24" y="13" fill="#e2e8f0" font-size="13" font-weight="${act === 1 ? '800' : '500'}">01 目标拆解</text>
      <line x1="108" y1="8" x2="146" y2="8" stroke="${act > 1 ? '#10b981' : '#334155'}" stroke-width="2.5" />
      <circle cx="158" cy="8" r="8" fill="${act > 2 ? '#10b981' : act === 2 ? '#f59e0b' : '#334155'}" />
      <text x="172" y="13" fill="#e2e8f0" font-size="13" font-weight="${act === 2 ? '800' : '500'}">02 工具调用</text>
      <line x1="256" y1="8" x2="294" y2="8" stroke="${act > 2 ? '#10b981' : '#334155'}" stroke-width="2.5" />
      <circle cx="306" cy="8" r="8" fill="${act > 3 ? '#10b981' : act === 3 ? '#22d3ee' : '#334155'}" />
      <text x="320" y="13" fill="#e2e8f0" font-size="13" font-weight="${act === 3 ? '800' : '500'}">03 反思自愈</text>
      <line x1="404" y1="8" x2="442" y2="8" stroke="${act > 3 ? '#10b981' : '#334155'}" stroke-width="2.5" />
      <circle cx="454" cy="8" r="8" fill="${act === 4 ? '#10b981' : '#334155'}" />
      <text x="468" y="13" fill="#e2e8f0" font-size="13" font-weight="${act === 4 ? '800' : '500'}">04 记忆与交付</text>
    </g>
    <text x="0" y="68" fill="#f8fafc" font-size="27" font-weight="700">${stageTitle}</text>
  </g>

  <!-- Persistent 4-Column Agent Control-Room Canvas -->
  <g transform="translate(52, 132)">
    <rect x="0" y="0" width="1176" height="534" rx="18" fill="#0f172a" stroke="#1e293b" stroke-width="2" />

    <!-- Column 1: Goal & Planner (always visible) -->
    <g transform="translate(28, 152)">
      <rect x="0" y="0" width="212" height="218" rx="16" fill="#172036" stroke="${act === 1 ? '#818cf8' : '#10b981'}" stroke-width="2.5" />
      <text x="20" y="34" fill="#a5b4fc" font-size="12" font-family="monospace" font-weight="700">01 · PLANNER</text>
      <text x="20" y="70" fill="#f8fafc" font-size="20" font-weight="800">用户复杂目标</text>
      <text x="20" y="106" fill="#cbd5e1" font-size="14">“汇总 Q4 营收、跑</text>
      <text x="20" y="128" fill="#cbd5e1" font-size="14">SQL 核对并输出图</text>
      <text x="20" y="150" fill="#cbd5e1" font-size="14">表分析报告”</text>
      <rect x="20" y="170" width="172" height="28" rx="8" fill="rgba(16,185,129,0.16)" />
      <text x="106" y="189" text-anchor="middle" fill="#6ee7b7" font-size="12" font-family="monospace">✓ 已拆解 3 子任务</text>
    </g>

    <!-- Wires Col 1 -> Col 2 -->
    <g fill="none" stroke="${act >= 1 ? '#818cf8' : '#334155'}" stroke-width="3">
      <path class="${act === 1 ? 'active-wire' : ''}" d="M 240 230 C 276 230, 276 92, 314 92" />
      <path class="${act === 1 ? 'active-wire' : ''}" d="M 240 261 L 314 261" />
      <path class="${act === 1 ? 'active-wire' : ''}" d="M 240 292 C 276 292, 276 430, 314 430" />
    </g>

    <!-- Column 2: 3 Parallel Subtasks (persistent coordinates) -->
    <g transform="translate(314, 34)">
      <rect x="0" y="0" width="218" height="116" rx="14" fill="#172036" stroke="${act >= 1 ? '#38bdf8' : '#334155'}" stroke-width="2" />
      <text x="18" y="30" fill="#7dd3fc" font-size="12" font-family="monospace">SUBTASK S1</text>
      <text x="18" y="62" fill="#f8fafc" font-size="18" font-weight="700">财报知识检索</text>
      <text x="18" y="92" fill="#94a3b8" font-size="13">RAG 向量库召回</text>

      <rect x="0" y="168" width="218" height="116" rx="14" fill="#172036" stroke="${act >= 1 ? '#38bdf8' : '#334155'}" stroke-width="2" />
      <text x="18" y="198" fill="#7dd3fc" font-size="12" font-family="monospace">SUBTASK S2</text>
      <text x="18" y="230" fill="#f8fafc" font-size="18" font-weight="700">指标 SQL 聚合</text>
      <text x="18" y="260" fill="#94a3b8" font-size="13">DuckDB 沙箱核对</text>

      <rect x="0" y="336" width="218" height="116" rx="14" fill="#172036" stroke="${act >= 1 ? '#38bdf8' : '#334155'}" stroke-width="2" />
      <text x="18" y="366" fill="#7dd3fc" font-size="12" font-family="monospace">SUBTASK S3</text>
      <text x="18" y="398" fill="#f8fafc" font-size="18" font-weight="700">可视化图表脚本</text>
      <text x="18" y="428" fill="#94a3b8" font-size="13">Python 绘图引擎</text>
    </g>

    <!-- Wires Col 2 -> Col 3 -->
    <g fill="none" stroke="${act >= 2 ? '#38bdf8' : '#334155'}" stroke-width="3">
      <line class="${act === 2 ? 'active-wire' : ''}" x1="532" y1="92" x2="604" y2="92" />
      <line class="${act === 2 ? 'active-wire' : ''}" x1="532" y1="260" x2="604" y2="260" stroke="${t2Color}" />
      <line class="${act === 2 ? 'active-wire' : ''}" x1="532" y1="428" x2="604" y2="428" />
    </g>

    <!-- Column 3: Tool Sandbox Execution + Critic Self-Healing Loop -->
    <g transform="translate(604, 34)">
      <!-- T1 -->
      <rect x="0" y="0" width="234" height="116" rx="14" fill="${act >= 2 ? 'rgba(16,185,129,0.14)' : '#141d2e'}" stroke="${act >= 2 ? '#10b981' : '#334155'}" stroke-width="2" />
      <text x="18" y="30" fill="#6ee7b7" font-size="12" font-family="monospace">TOOL T1 · RAG SEARCH</text>
      <text x="18" y="64" fill="#f8fafc" font-size="18" font-weight="700">检索 14 份财报段落</text>
      <text x="18" y="94" fill="${act >= 2 ? '#34d399' : '#64748b'}" font-size="14" font-weight="700">${act >= 2 ? '✓ 200 OK · 320ms' : '等待调度...'}</text>

      <!-- T2 (fails in Act 2, healed by Critic in Act 3) -->
      <rect class="${act === 2 ? 'warn-box' : ''}" x="0" y="168" width="234" height="116" rx="14" fill="${t2Bg}" stroke="${t2Color}" stroke-width="2.5" />
      <text x="18" y="198" fill="${act === 2 ? '#fca5a5' : '#6ee7b7'}" font-size="12" font-family="monospace">TOOL T2 · SQL SANDBOX</text>
      <text x="18" y="232" fill="#f8fafc" font-size="18" font-weight="700">${act === 3 || act === 4 ? '修正列名 rev_q4' : '执行 SELECT rev'}</text>
      <text x="18" y="262" fill="${act === 2 ? '#f87171' : act >= 3 ? '#34d399' : '#64748b'}" font-size="14" font-weight="700">${t2Text}</text>

      <!-- T3 -->
      <rect x="0" y="336" width="234" height="116" rx="14" fill="${act >= 2 ? 'rgba(16,185,129,0.14)' : '#141d2e'}" stroke="${act >= 2 ? '#10b981' : '#334155'}" stroke-width="2" />
      <text x="18" y="366" fill="#6ee7b7" font-size="12" font-family="monospace">TOOL T3 · CODE EXEC</text>
      <text x="18" y="400" fill="#f8fafc" font-size="18" font-weight="700">生成 SVG 趋势图表</text>
      <text x="18" y="430" fill="${act >= 2 ? '#34d399' : '#64748b'}" font-size="14" font-weight="700">${act >= 2 ? '✓ 渲染通过 · 680ms' : '等待调度...'}</text>
    </g>

    <!-- Critic Self-Healing Loop Banner (active in Act 3, archived ✓ in Act 4) -->
    ${
      act >= 3
        ? `<g>
             <path class="${act === 3 ? 'heal-loop' : ''}" d="M 721 318 C 721 356, 862 356, 862 292 C 862 252, 852 252, 838 252" fill="none" stroke="#22d3ee" stroke-width="3.5" />
             <rect x="614" y="328" width="214" height="32" rx="10" fill="rgba(34,211,238,0.18)" stroke="#22d3ee" stroke-width="1.5" />
             <text x="721" y="349" text-anchor="middle" fill="#67e8f9" font-size="12" font-family="monospace" font-weight="700">CRITIC · 自动反思重写 ✓</text>
           </g>`
        : ''
    }

    <!-- Wires Col 3 -> Col 4 -->
    <g fill="none" stroke="${act === 4 ? '#10b981' : '#334155'}" stroke-width="3">
      <path class="${act === 4 ? 'active-wire' : ''}" d="M 838 92 C 878 92, 878 214, 912 214" />
      <path class="${act === 4 ? 'active-wire' : ''}" d="M 838 260 L 912 260" />
      <path class="${act === 4 ? 'active-wire' : ''}" d="M 838 428 C 878 428, 878 308, 912 308" />
    </g>

    <!-- Column 4: Memory Vault & Final Deliverable -->
    <g transform="translate(912, 84)">
      <rect x="0" y="0" width="236" height="154" rx="16" fill="${act === 4 ? 'rgba(99,102,241,0.18)' : '#141d2e'}" stroke="${act === 4 ? '#818cf8' : '#334155'}" stroke-width="2" />
      <text x="20" y="34" fill="#c7d2fe" font-size="12" font-family="monospace" font-weight="700">MEMORY VAULT</text>
      <text x="20" y="70" fill="#f8fafc" font-size="19" font-weight="700">沉淀执行经验</text>
      <text x="20" y="102" fill="#94a3b8" font-size="13">记住 SQL 字段映射规则</text>
      <text x="20" y="130" fill="${act === 4 ? '#a5b4fc' : '#64748b'}" font-size="13" font-weight="700">${act === 4 ? '✓ 已写入长期记忆' : '待汇聚写入'}</text>

      <rect x="0" y="190" width="236" height="176" rx="16" fill="${act === 4 ? 'rgba(16,185,129,0.2)' : '#141d2e'}" stroke="${act === 4 ? '#10b981' : '#334155'}" stroke-width="2.5" />
      <text x="20" y="224" fill="#6ee7b7" font-size="12" font-family="monospace" font-weight="700">FINAL DELIVERABLE</text>
      <text x="20" y="262" fill="#f8fafc" font-size="22" font-weight="800">Q4 财报分析报告</text>
      <text x="20" y="296" fill="#cbd5e1" font-size="14">3 路数据全部校验一致</text>
      <rect x="20" y="316" width="196" height="32" rx="8" fill="${act === 4 ? '#10b981' : '#1e293b'}" />
      <text x="118" y="337" text-anchor="middle" fill="${act === 4 ? '#052e16' : '#64748b'}" font-size="13" font-family="monospace" font-weight="800">${act === 4 ? 'STATUS: DELIVERED ✓' : 'PENDING...'}</text>
    </g>
  </g>
</svg>`;
}

function renderSilkRoadStage(act: 1 | 2 | 3 | 4): string {
  const titleText =
    act === 1
      ? '丝绸之路 · 第 1 幕：张骞出长安，打通河西走廊至敦煌'
      : act === 2
        ? '第 2 幕：承接敦煌，分南北绿洲绕塔克拉玛干抵撒马尔罕'
        : act === 3
          ? '第 3 幕：陆路全线贯通，丝绸造纸西行 · 玻璃葡萄东传'
          : '第 4 幕：叠加海上丝绸之路，陆海双线合流欧亚文明动脉';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes drawRoute {
      0% { stroke-dashoffset: 900; }
      100% { stroke-dashoffset: 0; }
    }
    @keyframes tradePulse {
      0% { stroke-dashoffset: 64; }
      100% { stroke-dashoffset: 0; }
    }
    .new-route { stroke-dasharray: 900; animation: drawRoute 1.6s cubic-bezier(0.22, 1, 0.36, 1) both; }
    .pulse-west { stroke-dasharray: 14 14; animation: tradePulse 1.3s linear infinite; }
    .pulse-east { stroke-dasharray: 14 14; animation: tradePulse 1.3s linear infinite reverse; }
  </style>
  <rect width="1280" height="720" fill="#f3e7cf" />
  <rect x="22" y="22" width="1236" height="676" rx="18" fill="none" stroke="#8b6b43" stroke-width="2.5" />

  <!-- Top 4-Act Step Progress Rail -->
  <g transform="translate(52, 42)">
    <rect x="0" y="0" width="224" height="30" rx="15" fill="#7c2d12" />
    <text x="112" y="20" text-anchor="middle" fill="#fef3c7" font-size="13" font-family="monospace" font-weight="700">ACT 0${act} / 04 · SILK ROAD</text>
    <g transform="translate(248, 7)">
      <circle cx="10" cy="8" r="8" fill="${act > 1 ? '#15803d' : '#b45309'}" />
      <text x="24" y="13" fill="#451a03" font-size="13" font-weight="${act === 1 ? '800' : '500'}">01 长安→敦煌</text>
      <line x1="114" y1="8" x2="150" y2="8" stroke="${act > 1 ? '#15803d' : '#bca98c'}" stroke-width="2.5" />
      <circle cx="162" cy="8" r="8" fill="${act > 2 ? '#15803d' : act === 2 ? '#b45309' : '#c4b59d'}" />
      <text x="176" y="13" fill="#451a03" font-size="13" font-weight="${act === 2 ? '800' : '500'}">02 绿洲→撒马尔罕</text>
      <line x1="294" y1="8" x2="330" y2="8" stroke="${act > 2 ? '#15803d' : '#bca98c'}" stroke-width="2.5" />
      <circle cx="342" cy="8" r="8" fill="${act > 3 ? '#15803d' : act === 3 ? '#b45309' : '#c4b59d'}" />
      <text x="356" y="13" fill="#451a03" font-size="13" font-weight="${act === 3 ? '800' : '500'}">03 东西双向交流</text>
      <line x1="468" y1="8" x2="504" y2="8" stroke="${act > 3 ? '#15803d' : '#bca98c'}" stroke-width="2.5" />
      <circle cx="516" cy="8" r="8" fill="${act === 4 ? '#0369a1' : '#c4b59d'}" />
      <text x="530" y="13" fill="#451a03" font-size="13" font-weight="${act === 4 ? '800' : '500'}">04 陆海丝路合流</text>
    </g>
    <text x="0" y="68" fill="#29150a" font-size="27" font-family="Georgia, serif" font-weight="700">${titleText}</text>
  </g>

  <!-- Persistent Eurasian Parchment Map -->
  <g transform="translate(52, 132)">
    <rect x="0" y="0" width="1176" height="462" rx="14" fill="#d8e5e8" stroke="#8b6b43" stroke-width="2" />
    <!-- Eurasian Landmass Silhouette -->
    <path d="M 38 66 L 260 36 L 620 42 L 990 54 L 1130 132 L 1094 270 L 966 312 L 844 260 L 728 326 L 628 242 L 460 288 L 320 226 L 176 238 L 76 172 Z" fill="#e7d2a8" stroke="#7c5c34" stroke-width="2" />
    <!-- Taklamakan Desert Oval -->
    <ellipse cx="690" cy="186" rx="88" ry="38" fill="#d6b47c" stroke="#92400e" stroke-width="1.5" stroke-dasharray="6 4" />
    <text x="690" y="191" text-anchor="middle" fill="#78350f" font-size="13" font-weight="700">塔克拉玛干沙漠</text>

    <!-- Leg 1: Chang'an (1010,206) -> Dunhuang (826,184) -->
    <path class="${act === 1 ? 'new-route' : ''}" d="M 1010 206 Q 920 176 826 184" fill="none" stroke="#b91c1c" stroke-width="${act === 1 ? '6' : '4.5'}" stroke-linecap="round" />

    <!-- Leg 2: Dunhuang (826,184) -> North/South Oasis Arcs -> Samarkand (492,164) -> Venice (142,134) -->
    ${
      act >= 2
        ? `<path class="${act === 2 ? 'new-route' : ''}" d="M 826 184 Q 690 112 560 168 Q 526 164 492 164" fill="none" stroke="#c2410c" stroke-width="${act === 2 ? '5.5' : '4'}" stroke-linecap="round" />
           <path class="${act === 2 ? 'new-route' : ''}" d="M 826 184 Q 690 258 560 168" fill="none" stroke="#d97706" stroke-width="${act === 2 ? '5' : '3.5'}" stroke-linecap="round" />
           <path class="${act === 2 ? 'new-route' : ''}" d="M 492 164 Q 320 120 142 134" fill="none" stroke="#b45309" stroke-width="${act === 2 ? '5' : '4'}" stroke-linecap="round" />`
        : ''
    }

    <!-- Act 3: Bidirectional Cultural & Trade Pulses along the Land Silk Road -->
    ${
      act >= 3
        ? `<path class="pulse-west" d="M 1010 206 Q 690 112 142 134" fill="none" stroke="#fde047" stroke-width="3.5" />
           <path class="pulse-east" d="M 142 144 Q 690 254 1010 216" fill="none" stroke="#10b981" stroke-width="3" />
           <rect x="278" y="64" width="234" height="34" rx="10" fill="rgba(124,45,18,0.88)" />
           <text x="395" y="86" text-anchor="middle" fill="#fef3c7" font-size="13" font-weight="700">← 西行：丝绸 · 造纸 · 瓷器</text>
           <rect x="278" y="210" width="234" height="34" rx="10" fill="rgba(21,128,61,0.88)" />
           <text x="395" y="232" text-anchor="middle" fill="#ecfdf5" font-size="13" font-weight="700">东传：玻璃 · 葡萄 · 乐器 →</text>`
        : ''
    }

    <!-- Act 4: Maritime Silk Road Joining Land Route -->
    ${
      act === 4
        ? `<path class="new-route" d="M 1038 286 C 950 404, 796 426, 684 352 C 520 392, 340 330, 142 134" fill="none" stroke="#0284c7" stroke-width="5.5" stroke-linecap="round" />
           <circle cx="1038" cy="286" r="8" fill="#0284c7" stroke="#ffffff" stroke-width="2" />
           <text x="1054" y="292" fill="#0c4a6e" font-size="15" font-weight="800">泉州港</text>
           <rect x="646" y="384" width="310" height="36" rx="10" fill="rgba(2,132,199,0.9)" />
           <text x="801" y="407" text-anchor="middle" fill="#f0f9ff" font-size="14" font-weight="700">海上丝路：泉州 → 马六甲 → 印度洋 → 威尼斯</text>`
        : ''
    }

    <!-- Persistent Key Cities -->
    <g>
      <circle cx="1010" cy="206" r="9" fill="#991b1b" stroke="#fef3c7" stroke-width="2.5" />
      <text x="1028" y="212" fill="#451a03" font-size="16" font-weight="800">长安</text>

      <circle cx="826" cy="184" r="8" fill="${act >= 1 ? '#b45309' : '#94a3b8'}" stroke="#fef3c7" stroke-width="2" />
      <text x="826" y="166" text-anchor="middle" fill="#451a03" font-size="15" font-weight="800">敦煌</text>

      <circle cx="492" cy="164" r="8" fill="${act >= 2 ? '#b45309' : '#94a3b8'}" stroke="#fef3c7" stroke-width="2" />
      <text x="492" y="146" text-anchor="middle" fill="#451a03" font-size="15" font-weight="800">撒马尔罕</text>

      <circle cx="142" cy="134" r="9" fill="${act >= 2 ? '#15803d' : '#94a3b8'}" stroke="#fef3c7" stroke-width="2.5" />
      <text x="142" y="114" text-anchor="middle" fill="#451a03" font-size="16" font-weight="800">威尼斯 / 罗马</text>
    </g>
  </g>

  <!-- Persistent Bottom Historical Telemetry Strip -->
  <g transform="translate(52, 610)">
    <rect x="0" y="0" width="1176" height="66" rx="12" fill="#e9d8b4" stroke="#8b6b43" stroke-width="1.5" />
    <text x="26" y="39" fill="#451a03" font-size="17" font-weight="700">${
      act === 1
        ? '公元前 138 年 · 张骞凿空西域，河西四郡确立丝路东段干线'
        : act === 2
          ? '绿洲商道延伸 7,000+ 公里，驼队穿越帕米尔高原直连中亚与地中海'
          : act === 3
            ? '双向文明互鉴：东方四大发明西传，西方天文、农作物与艺术东来'
            : '陆海双丝路合流：构建人类历史上首张横跨欧亚非的洲际贸易与文化网络'
    }</text>
  </g>
</svg>`;
}

export const VIDEO_4ACT_TEMPLATES: IShowcaseTemplate[] = [
  {
    id: 'ai-agent-reasoning-loop-4act',
    title: 'AI Agent 自主规划与反思闭环（4 幕）',
    description:
      '4 幕同一张 Agent 中控画布连续演进：目标拆解 → 并发调工具捕错 → Critic 反思自愈 → 写入记忆交付。',
    prompt:
      '制作 4 幕深色科技编辑部风格的 AI Agent 推理闭环递进动画，全程固定 4 列中控画布与顶部进度轨：第 1 幕 Planner 将复杂目标拆解为 S1/S2/S3 三条并行子任务；第 2 幕调用 RAG、SQL 与绘图沙箱并捕获 T2 SQL 字段报错；第 3 幕 Critic 反思环路从 T2 触发自愈重试并修复通过；第 4 幕三路汇聚写入长期记忆库并交付最终报告。',
    category: 'tech',
    mode: 'video',
    aspectRatio: '16:9',
    background: 'dark-grid',
    stylePreset: 'editorial-diagram',
    tags: ['4 幕精品', 'AI Agent', '反思自愈'],
    scenes: [
      {
        id: 'scene-agent4-1',
        title: '01 · 目标拆解为 3 条子任务',
        durationMs: 4200,
        transition: 'fade',
        subtitle:
          '第一幕：Planner 接收复杂分析指令，在画布中并行拆解为检索、SQL 聚合与绘图 3 条子任务。',
        stylePreset: 'editorial-diagram',
        svgMarkup: renderAgentLoopStage(1),
      },
      {
        id: 'scene-agent4-2',
        title: '02 · 并发调工具与异常捕获',
        durationMs: 4200,
        transition: 'fade',
        subtitle: '第二幕：三路沙箱工具并发执行，T1 与 T3 顺利返回，T2 触发 SQL 列名不匹配报错。',
        stylePreset: 'editorial-diagram',
        svgMarkup: renderAgentLoopStage(2),
      },
      {
        id: 'scene-agent4-3',
        title: '03 · Critic 反思环路自愈',
        durationMs: 4500,
        transition: 'fade',
        subtitle: '第三幕：Critic 节点读取报错日志，自动修正 SQL 列名为 rev_q4 并重跑校验通过。',
        stylePreset: 'editorial-diagram',
        svgMarkup: renderAgentLoopStage(3),
      },
      {
        id: 'scene-agent4-4',
        title: '04 · 记忆沉淀与报告交付',
        durationMs: 4500,
        transition: 'zoom',
        subtitle: '第四幕：三路校验结果汇聚输出完整报告，同时将字段映射经验写入长期记忆库。',
        stylePreset: 'editorial-diagram',
        svgMarkup: renderAgentLoopStage(4),
      },
    ],
  },
  {
    id: 'silk-road-epic-4act',
    title: '历史史诗：丝绸之路欧亚大动脉（4 幕）',
    description:
      '4 幕同一张欧亚羊皮纸地图逐层叠加：长安→敦煌 → 南北绿洲→撒马尔罕 → 东西双向脉冲 → 海上丝路合流。',
    prompt:
      '制作 4 幕羊皮纸历史地图递进动画，全程复用同一欧亚大陆轮廓与城市坐标：第 1 幕绘制长安经河西走廊至敦煌；第 2 幕保留前段，分南北两线绕行塔克拉玛干沙漠抵撒马尔罕与威尼斯；第 3 幕点亮丝绸造纸西行与玻璃葡萄东传双向脉冲；第 4 幕叠加泉州经马六甲至威尼斯的海上丝路，实现陆海双线合流。',
    category: 'edu',
    mode: 'video',
    aspectRatio: '16:9',
    background: 'light-paper',
    stylePreset: 'editorial-diagram',
    tags: ['4 幕精品', '历史地理', '丝绸之路'],
    scenes: [
      {
        id: 'scene-silk4-1',
        title: '01 · 长安启程至敦煌',
        durationMs: 4200,
        transition: 'fade',
        subtitle: '第一幕：公元前 138 年张骞出使西域，沿河西走廊打通长安至敦煌的丝路咽喉。',
        stylePreset: 'editorial-diagram',
        svgMarkup: renderSilkRoadStage(1),
      },
      {
        id: 'scene-silk4-2',
        title: '02 · 南北绿洲通往中亚',
        durationMs: 4200,
        transition: 'fade',
        subtitle: '第二幕：商队自敦煌分南北两道绕行塔克拉玛干沙漠，汇聚撒马尔罕直连地中海。',
        stylePreset: 'editorial-diagram',
        svgMarkup: renderSilkRoadStage(2),
      },
      {
        id: 'scene-silk4-3',
        title: '03 · 东西文明双向互鉴',
        durationMs: 4500,
        transition: 'fade',
        subtitle: '第三幕：陆路动脉贯通后，东方丝绸与造纸术西行，西方玻璃、葡萄与乐器源源东传。',
        stylePreset: 'editorial-diagram',
        svgMarkup: renderSilkRoadStage(3),
      },
      {
        id: 'scene-silk4-4',
        title: '04 · 陆海丝路双线合流',
        durationMs: 4500,
        transition: 'zoom',
        subtitle:
          '第四幕：泉州出发的海上丝绸之路穿越印度洋汇入地中海，与陆路共同构成欧亚文明大动脉。',
        stylePreset: 'editorial-diagram',
        svgMarkup: renderSilkRoadStage(4),
      },
    ],
  },
];
