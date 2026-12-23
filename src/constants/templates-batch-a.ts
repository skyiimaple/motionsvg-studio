import type { IShowcaseTemplate } from '@/types/animation';

export const BATCH_A_TEMPLATES: IShowcaseTemplate[] = [
  {
    id: 'rag-pipeline-flow',
    title: 'RAG 检索增强生成 3 幕解说',
    description: '3 幕科技博主风流程图：文档切片向量化、混合检索召回与上下文重排生成。',
    prompt:
      '用 3 幕黑曜石编辑部架构图风格动画拆解 RAG 检索增强生成：第 1 幕展示 PDF/Markdown 知识文档切片并编码为 Embedding 向量存入向量库；第 2 幕展示用户提问触发向量相似度与关键词双路混合检索及 Rerank 重排；第 3 幕展示带引用角标的高可信回答流式输出。',
    category: 'tech',
    mode: 'video',
    aspectRatio: '16:9',
    background: 'dark-grid',
    stylePreset: 'editorial-diagram',
    tags: ['多场景解说', 'RAG 架构', '向量检索'],
    scenes: [
      {
        id: 'scene-rag-1',
        title: '01 · 知识文档切片与向量化',
        durationMs: 4200,
        transition: 'fade',
        subtitle: '先将私有文档按语义切分成 Chunk，再经 Embedding 模型编码写入向量索引。',
        stylePreset: 'editorial-diagram',
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes fadeUp {
      0% { opacity: 0.15; transform: translateY(18px); }
      100% { opacity: 1; transform: translateY(0); }
    }
    @keyframes dashMove {
      0% { stroke-dashoffset: 240; }
      100% { stroke-dashoffset: 0; }
    }
    .hdr { animation: fadeUp 0.6s ease-out both; }
    .box1 { animation: fadeUp 0.6s 0.15s ease-out both; }
    .box2 { animation: fadeUp 0.6s 0.45s ease-out both; }
    .box3 { animation: fadeUp 0.6s 0.75s ease-out both; }
    .link { stroke-dasharray: 240; animation: dashMove 1.1s 0.35s ease-out both; }
  </style>
  <rect width="1280" height="720" fill="#090b10" />
  <g class="hdr">
    <rect x="84" y="64" width="212" height="32" rx="16" fill="rgba(249,115,22,0.14)" stroke="#f97316" stroke-width="1.5" />
    <text x="190" y="85" text-anchor="middle" fill="#fb923c" font-size="14" font-family="monospace" font-weight="700">RAG 01 · INGESTION</text>
    <text x="84" y="144" fill="#f8fafc" font-size="38" font-weight="800">文档切片与向量入库</text>
  </g>
  <path class="link" d="M 380 390 L 490 390" stroke="#f97316" stroke-width="3.5" fill="none" stroke-linecap="round" />
  <path class="link" d="M 790 390 L 900 390" stroke="#22d3ee" stroke-width="3.5" fill="none" stroke-linecap="round" />
  <g class="box1">
    <rect x="84" y="250" width="296" height="280" rx="20" fill="#141821" stroke="rgba(255,255,255,0.12)" stroke-width="1.5" />
    <text x="118" y="300" fill="#9aa4b2" font-size="14" font-family="monospace">RAW DOCUMENTS</text>
    <rect x="118" y="330" width="228" height="46" rx="10" fill="#1b202c" />
    <text x="138" y="360" fill="#f8fafc" font-size="17">产品手册.pdf</text>
    <rect x="118" y="392" width="228" height="46" rx="10" fill="#1b202c" />
    <text x="138" y="422" fill="#f8fafc" font-size="17">API_规范.md</text>
    <rect x="118" y="454" width="228" height="46" rx="10" fill="#1b202c" />
    <text x="138" y="484" fill="#f8fafc" font-size="17">FAQ_知识库.json</text>
  </g>
  <g class="box2">
    <rect x="490" y="250" width="300" height="280" rx="20" fill="#141821" stroke="#f97316" stroke-width="2" />
    <text x="524" y="300" fill="#fb923c" font-size="14" font-family="monospace">CHUNKING + EMBED</text>
    <rect x="524" y="332" width="232" height="50" rx="10" fill="rgba(249,115,22,0.14)" />
    <text x="640" y="364" text-anchor="middle" fill="#fdba74" font-size="17" font-weight="600">chunk_size: 512</text>
    <rect x="524" y="400" width="232" height="50" rx="10" fill="rgba(249,115,22,0.14)" />
    <text x="640" y="432" text-anchor="middle" fill="#fdba74" font-size="17" font-weight="600">overlap: 64 tokens</text>
    <text x="640" y="492" text-anchor="middle" fill="#9aa4b2" font-size="15" font-family="monospace">[0.21, -0.84, 0.55, ...]</text>
  </g>
  <g class="box3">
    <rect x="900" y="250" width="296" height="280" rx="20" fill="#141821" stroke="#22d3ee" stroke-width="2" />
    <text x="934" y="300" fill="#67e8f9" font-size="14" font-family="monospace">VECTOR STORE</text>
    <ellipse cx="1048" cy="370" rx="76" ry="22" fill="rgba(34,211,238,0.22)" stroke="#22d3ee" stroke-width="2" />
    <path d="M 972 370 L 972 454 A 76 22 0 0 0 1124 454 L 1124 370" fill="rgba(34,211,238,0.1)" stroke="#22d3ee" stroke-width="2" />
    <text x="1048" y="426" text-anchor="middle" fill="#f8fafc" font-size="18" font-weight="700">HNSW 索引</text>
    <text x="1048" y="502" text-anchor="middle" fill="#67e8f9" font-size="15" font-family="monospace">1.2M vectors ready</text>
  </g>
</svg>`,
      },
      {
        id: 'scene-rag-2',
        title: '02 · 双路混合检索与重排',
        durationMs: 4200,
        transition: 'slide-left',
        subtitle:
          '查询时并行执行语义向量检索与 BM25 关键词检索，再通过 Rerank 模型精选 Top-K 片段。',
        stylePreset: 'editorial-diagram',
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes barIn {
      0% { transform: scaleX(0); }
      100% { transform: scaleX(1); }
    }
    @keyframes pulseLine {
      0% { stroke-dashoffset: 140; }
      100% { stroke-dashoffset: 0; }
    }
    .flow { stroke-dasharray: 14 8; animation: pulseLine 1.2s linear infinite; }
    .score { transform-box: fill-box; transform-origin: left center; animation: barIn 0.9s 0.35s ease-out both; }
  </style>
  <rect width="1280" height="720" fill="#090b10" />
  <rect x="84" y="64" width="218" height="32" rx="16" fill="rgba(34,211,238,0.14)" stroke="#22d3ee" stroke-width="1.5" />
  <text x="193" y="85" text-anchor="middle" fill="#67e8f9" font-size="14" font-family="monospace" font-weight="700">RAG 02 · RETRIEVAL</text>
  <text x="84" y="144" fill="#f8fafc" font-size="38" font-weight="800">混合检索与 Rerank 重排</text>
  <rect x="84" y="310" width="236" height="120" rx="18" fill="#141821" stroke="#f97316" stroke-width="2" />
  <text x="202" y="362" text-anchor="middle" fill="#fb923c" font-size="14" font-family="monospace">USER QUERY</text>
  <text x="202" y="398" text-anchor="middle" fill="#f8fafc" font-size="19" font-weight="700">如何配置限流策略？</text>
  <g fill="none" stroke-width="3">
    <path class="flow" d="M 320 350 L 420 280" stroke="#22d3ee" />
    <path class="flow" d="M 320 390 L 420 460" stroke="#a78bfa" />
    <path class="flow" d="M 700 280 L 790 350" stroke="#22d3ee" />
    <path class="flow" d="M 700 460 L 790 390" stroke="#a78bfa" />
  </g>
  <rect x="420" y="218" width="280" height="122" rx="18" fill="#141821" stroke="#22d3ee" stroke-width="2" />
  <text x="560" y="266" text-anchor="middle" fill="#67e8f9" font-size="14" font-family="monospace">DENSE VECTOR</text>
  <text x="560" y="306" text-anchor="middle" fill="#f8fafc" font-size="22" font-weight="700">语义相似度召回</text>
  <rect x="420" y="400" width="280" height="122" rx="18" fill="#141821" stroke="#a78bfa" stroke-width="2" />
  <text x="560" y="448" text-anchor="middle" fill="#c4b5fd" font-size="14" font-family="monospace">BM25 SPARSE</text>
  <text x="560" y="488" text-anchor="middle" fill="#f8fafc" font-size="22" font-weight="700">精确关键词召回</text>
  <g transform="translate(790, 218)">
    <rect x="0" y="0" width="406" height="304" rx="20" fill="#141821" stroke="#34d399" stroke-width="2" />
    <text x="32" y="44" fill="#6ee7b7" font-size="14" font-family="monospace">RERANK TOP-3</text>
    <text x="32" y="96" fill="#f8fafc" font-size="17">#1 API 网关令牌桶配置 (0.96)</text>
    <rect x="32" y="108" width="342" height="16" rx="8" fill="#1b202c" />
    <rect class="score" x="32" y="108" width="328" height="16" rx="8" fill="#34d399" />
    <text x="32" y="170" fill="#f8fafc" font-size="17">#2 Redis 滑动窗口限流 (0.89)</text>
    <rect x="32" y="182" width="342" height="16" rx="8" fill="#1b202c" />
    <rect class="score" x="32" y="182" width="298" height="16" rx="8" fill="#f97316" />
    <text x="32" y="244" fill="#f8fafc" font-size="17">#3 错误码 429 降级方案 (0.82)</text>
    <rect x="32" y="256" width="342" height="16" rx="8" fill="#1b202c" />
    <rect class="score" x="32" y="256" width="262" height="16" rx="8" fill="#22d3ee" />
  </g>
</svg>`,
      },
      {
        id: 'scene-rag-3',
        title: '03 · 注入上下文与带引用生成',
        durationMs: 4200,
        transition: 'zoom',
        subtitle: '将高相关切片注入 Prompt，让大模型生成有据可依、附带精确来源引用的答案。',
        stylePreset: 'editorial-diagram',
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes popCard {
      0% { opacity: 0.2; transform: scale(0.95); }
      100% { opacity: 1; transform: scale(1); }
    }
    .panel { transform-box: fill-box; transform-origin: center; animation: popCard 0.65s ease-out both; }
  </style>
  <rect width="1280" height="720" fill="#090b10" />
  <rect x="84" y="64" width="218" height="32" rx="16" fill="rgba(52,211,153,0.14)" stroke="#34d399" stroke-width="1.5" />
  <text x="193" y="85" text-anchor="middle" fill="#6ee7b7" font-size="14" font-family="monospace" font-weight="700">RAG 03 · GROUNDED</text>
  <text x="84" y="144" fill="#f8fafc" font-size="38" font-weight="800">有据可查的流式答案生成</text>
  <g class="panel" transform="translate(84, 210)">
    <rect x="0" y="0" width="1112" height="380" rx="24" fill="#141821" stroke="#f97316" stroke-width="2" />
    <text x="48" y="60" fill="#fb923c" font-size="15" font-family="monospace" font-weight="700">GROUNDED RESPONSE · CITATIONS VERIFIED</text>
    <text x="48" y="132" fill="#f8fafc" font-size="26" font-weight="600">建议在 API 网关层启用令牌桶限流，默认 qps=200 [1]，</text>
    <text x="48" y="182" fill="#f8fafc" font-size="26" font-weight="600">并对热点租户叠加 Redis 滑动窗口做二级保护 [2]。</text>
    <rect x="48" y="248" width="480" height="82" rx="14" fill="#1b202c" stroke="rgba(52,211,153,0.45)" />
    <text x="74" y="284" fill="#6ee7b7" font-size="15" font-family="monospace">[1] API_规范.md · L42–L68</text>
    <text x="74" y="312" fill="#9aa4b2" font-size="15">相似度 0.96 · 已核验</text>
    <rect x="556" y="248" width="480" height="82" rx="14" fill="#1b202c" stroke="rgba(249,115,22,0.45)" />
    <text x="582" y="284" fill="#fb923c" font-size="15" font-family="monospace">[2] 架构设计手册.pdf · P18</text>
    <text x="582" y="312" fill="#9aa4b2" font-size="15">相似度 0.89 · 已核验</text>
  </g>
</svg>`,
      },
    ],
  },
  {
    id: 'redis-cache-defense',
    title: 'Redis 缓存穿透 / 击穿 / 雪崩防御',
    description: '单图讲清高并发后端三大经典缓存异常与对应工程防御策略。',
    prompt:
      '用深色科技架构图风格绘制 Redis 缓存三大异常防御对照图：并排三张卡片分别展示「缓存穿透 → 布隆过滤器 + 空值缓存」「缓存击穿 → 互斥锁 + 逻辑过期」「缓存雪崩 → 随机 TTL + 多级缓存」，每张卡片含脉冲流线与状态徽章。',
    category: 'tech',
    mode: 'svg',
    aspectRatio: '16:9',
    background: 'dark-grid',
    stylePreset: 'editorial-diagram',
    tags: ['后端架构', 'Redis', '技术科普'],
    scenes: [
      {
        id: 'scene-redis-1',
        title: '缓存三大异常防御',
        durationMs: 5500,
        transition: 'fade',
        subtitle: '',
        stylePreset: 'editorial-diagram',
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes riseCard {
      0% { opacity: 0.2; transform: translateY(16px); }
      100% { opacity: 1; transform: translateY(0); }
    }
    @keyframes shieldPulse {
      0%, 100% { opacity: 0.7; }
      50% { opacity: 1; }
    }
    .c1 { animation: riseCard 0.6s 0s ease-out both; }
    .c2 { animation: riseCard 0.6s 0.25s ease-out both; }
    .c3 { animation: riseCard 0.6s 0.5s ease-out both; }
    .shield { animation: shieldPulse 2s ease-in-out infinite; }
  </style>
  <rect width="1280" height="720" fill="#090b10" />
  <text x="84" y="92" fill="#fb923c" font-size="14" font-family="monospace" font-weight="700">HIGH CONCURRENCY · CACHE DEFENSE</text>
  <text x="84" y="138" fill="#f8fafc" font-size="38" font-weight="800">Redis 缓存穿透、击穿与雪崩防御架构</text>
  <g class="c1" transform="translate(84, 198)">
    <rect x="0" y="0" width="344" height="440" rx="22" fill="#141821" stroke="#f97316" stroke-width="2" />
    <text x="32" y="54" fill="#fb923c" font-size="14" font-family="monospace" font-weight="700">01 · PENETRATION</text>
    <text x="32" y="102" fill="#f8fafc" font-size="28" font-weight="800">缓存穿透</text>
    <text x="32" y="140" fill="#9aa4b2" font-size="16">查询不存在的 Key 直击 DB</text>
    <rect class="shield" x="32" y="186" width="280" height="66" rx="14" fill="rgba(249,115,22,0.14)" stroke="#f97316" />
    <text x="172" y="226" text-anchor="middle" fill="#fed7aa" font-size="18" font-weight="700">BloomFilter 布隆过滤器</text>
    <rect x="32" y="276" width="280" height="66" rx="14" fill="#1b202c" />
    <text x="172" y="316" text-anchor="middle" fill="#e2e8f0" font-size="17">缓存空值 (短 TTL)</text>
    <text x="32" y="396" fill="#34d399" font-size="15" font-family="monospace">✓ DB 压力降幅 99%+</text>
  </g>
  <g class="c2" transform="translate(468, 198)">
    <rect x="0" y="0" width="344" height="440" rx="22" fill="#141821" stroke="#22d3ee" stroke-width="2" />
    <text x="32" y="54" fill="#67e8f9" font-size="14" font-family="monospace" font-weight="700">02 · BREAKDOWN</text>
    <text x="32" y="102" fill="#f8fafc" font-size="28" font-weight="800">缓存击穿</text>
    <text x="32" y="140" fill="#9aa4b2" font-size="16">热点 Key 过期瞬间高并发</text>
    <rect class="shield" x="32" y="186" width="280" height="66" rx="14" fill="rgba(34,211,238,0.14)" stroke="#22d3ee" />
    <text x="172" y="226" text-anchor="middle" fill="#cffafe" font-size="18" font-weight="700">Singleflight / 互斥锁</text>
    <rect x="32" y="276" width="280" height="66" rx="14" fill="#1b202c" />
    <text x="172" y="316" text-anchor="middle" fill="#e2e8f0" font-size="17">热点数据逻辑过期续期</text>
    <text x="32" y="396" fill="#34d399" font-size="15" font-family="monospace">✓ 仅单线程回源重建</text>
  </g>
  <g class="c3" transform="translate(852, 198)">
    <rect x="0" y="0" width="344" height="440" rx="22" fill="#141821" stroke="#a78bfa" stroke-width="2" />
    <text x="32" y="54" fill="#c4b5fd" font-size="14" font-family="monospace" font-weight="700">03 · AVALANCHE</text>
    <text x="32" y="102" fill="#f8fafc" font-size="28" font-weight="800">缓存雪崩</text>
    <text x="32" y="140" fill="#9aa4b2" font-size="16">大量 Key 同时过期或宕机</text>
    <rect class="shield" x="32" y="186" width="280" height="66" rx="14" fill="rgba(167,139,250,0.14)" stroke="#a78bfa" />
    <text x="172" y="226" text-anchor="middle" fill="#e9d5ff" font-size="18" font-weight="700">TTL 随机抖动 + 集群</text>
    <rect x="32" y="276" width="280" height="66" rx="14" fill="#1b202c" />
    <text x="172" y="316" text-anchor="middle" fill="#e2e8f0" font-size="17">本地多级缓存 + 熔断</text>
    <text x="32" y="396" fill="#34d399" font-size="15" font-family="monospace">✓ SLA 稳定 99.99%</text>
  </g>
</svg>`,
      },
    ],
  },
  {
    id: 'microservices-gateway-mesh',
    title: '微服务 API 网关与流量路由图',
    description: '极简科技风流量拓扑：客户端经网关分发至认证、订单、推理服务与限流熔断节点。',
    prompt:
      '绘制一张深海黑蓝极简科技风格的微服务 API 网关流量路由动画：左侧 Client 请求流入中央 API Gateway（带 TLS/限流标签），右侧通过动态虚线分流到 Auth 认证、Order 订单、AI 推理三个微服务节点，并在底部展示熔断降级状态条。',
    category: 'tech',
    mode: 'svg',
    aspectRatio: '16:9',
    background: 'dark-grid',
    stylePreset: 'minimal-tech',
    tags: ['微服务', 'API 网关', '拓扑连线'],
    scenes: [
      {
        id: 'scene-gw-1',
        title: 'API 网关分流拓扑',
        durationMs: 5000,
        transition: 'fade',
        subtitle: '',
        stylePreset: 'minimal-tech',
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes flowDash {
      0% { stroke-dashoffset: 120; }
      100% { stroke-dashoffset: 0; }
    }
    @keyframes nodeBeat {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.04); }
    }
    .stream { stroke-dasharray: 12 8; animation: flowDash 1.2s linear infinite; }
    .gw { transform-box: fill-box; transform-origin: center; animation: nodeBeat 2.4s ease-in-out infinite; }
  </style>
  <rect width="1280" height="720" fill="#090d16" />
  <text x="84" y="96" fill="#38bdf8" font-size="14" font-family="monospace" font-weight="700">SERVICE MESH · TRAFFIC ROUTING</text>
  <text x="84" y="142" fill="#f8fafc" font-size="38" font-weight="800">微服务网关与动态熔断路由</text>
  <g fill="none" stroke-width="3">
    <path class="stream" d="M 310 380 L 450 380" stroke="#38bdf8" />
    <path class="stream" d="M 730 340 L 890 250" stroke="#34d399" />
    <path class="stream" d="M 730 380 L 890 380" stroke="#38bdf8" />
    <path class="stream" d="M 730 420 L 890 510" stroke="#f97316" />
  </g>
  <rect x="84" y="316" width="226" height="128" rx="18" fill="#131c2e" stroke="#38bdf8" stroke-width="2" />
  <text x="197" y="368" text-anchor="middle" fill="#7dd3fc" font-size="14" font-family="monospace">CLIENTS</text>
  <text x="197" y="404" text-anchor="middle" fill="#f8fafc" font-size="22" font-weight="700">Web / App / CLI</text>
  <g class="gw">
    <rect x="450" y="276" width="280" height="208" rx="22" fill="#17253d" stroke="#38bdf8" stroke-width="3" />
    <text x="590" y="330" text-anchor="middle" fill="#38bdf8" font-size="14" font-family="monospace" font-weight="700">API GATEWAY</text>
    <text x="590" y="376" text-anchor="middle" fill="#f8fafc" font-size="26" font-weight="800">统一接入网关</text>
    <text x="590" y="422" text-anchor="middle" fill="#cbd5e1" font-size="15">TLS · JWT · RateLimit</text>
  </g>
  <g transform="translate(890, 198)">
    <rect x="0" y="0" width="306" height="96" rx="16" fill="#131c2e" stroke="#34d399" stroke-width="2" />
    <text x="28" y="42" fill="#6ee7b7" font-size="13" font-family="monospace">SERVICE A · HEALTHY</text>
    <text x="28" y="72" fill="#f8fafc" font-size="20" font-weight="700">Auth 认证中心</text>
  </g>
  <g transform="translate(890, 332)">
    <rect x="0" y="0" width="306" height="96" rx="16" fill="#131c2e" stroke="#38bdf8" stroke-width="2" />
    <text x="28" y="42" fill="#7dd3fc" font-size="13" font-family="monospace">SERVICE B · CANARY 20%</text>
    <text x="28" y="72" fill="#f8fafc" font-size="20" font-weight="700">Order 订单服务</text>
  </g>
  <g transform="translate(890, 466)">
    <rect x="0" y="0" width="306" height="96" rx="16" fill="#131c2e" stroke="#f97316" stroke-width="2" />
    <text x="28" y="42" fill="#fdba74" font-size="13" font-family="monospace">SERVICE C · CIRCUIT OPEN</text>
    <text x="28" y="72" fill="#f8fafc" font-size="20" font-weight="700">AI 推理集群</text>
  </g>
  <rect x="84" y="596" width="1112" height="58" rx="14" fill="rgba(56,189,248,0.1)" stroke="rgba(56,189,248,0.3)" />
  <text x="116" y="632" fill="#cbd5e1" font-size="16" font-family="monospace">STATUS: 42,800 RPS  ·  P99 LATENCY 24ms  ·  AUTO FALLBACK ENABLED</text>
</svg>`,
      },
    ],
  },
  {
    id: 'docker-container-layers',
    title: 'Docker 镜像分层与容器隔离原理',
    description: '清晰拆解只读镜像层（Image Layers）与顶部可写容器层（Copy-on-Write）叠放机制。',
    prompt:
      '用极简科技蓝风格绘制 Docker 镜像分层动画：左侧由下至上错峰叠放 Alpine 基础层、Node 运行时层、依赖包层、应用代码层（全部标记 RO 只读），顶部浮动暖橙色 Container 层（RW 可写），右侧解释 Copy-on-Write 写时复制机制。',
    category: 'tech',
    mode: 'svg',
    aspectRatio: '16:9',
    background: 'midnight',
    stylePreset: 'minimal-tech',
    tags: ['Docker', '容器化', '分层架构'],
    scenes: [
      {
        id: 'scene-docker-1',
        title: 'Docker 分层堆叠示意图',
        durationMs: 5000,
        transition: 'fade',
        subtitle: '',
        stylePreset: 'minimal-tech',
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes stackIn {
      0% { opacity: 0.2; transform: translateY(16px); }
      100% { opacity: 1; transform: translateY(0); }
    }
    .l1 { animation: stackIn 0.55s 0s ease-out both; }
    .l2 { animation: stackIn 0.55s 0.2s ease-out both; }
    .l3 { animation: stackIn 0.55s 0.4s ease-out both; }
    .l4 { animation: stackIn 0.55s 0.6s ease-out both; }
    .l5 { animation: stackIn 0.55s 0.85s ease-out both; }
  </style>
  <rect width="1280" height="720" fill="#090d16" />
  <text x="84" y="96" fill="#38bdf8" font-size="14" font-family="monospace" font-weight="700">CONTAINER INTERNALS · UNIONFS</text>
  <text x="84" y="142" fill="#f8fafc" font-size="38" font-weight="800">Docker 镜像分层与写时复制机制</text>
  <g transform="translate(84, 210)">
    <g class="l5">
      <rect x="0" y="0" width="580" height="74" rx="14" fill="rgba(249,115,22,0.22)" stroke="#f97316" stroke-width="2.5" />
      <text x="28" y="45" fill="#ffedd5" font-size="22" font-weight="800">Container 可写容器层</text>
      <text x="550" y="44" text-anchor="end" fill="#fb923c" font-size="15" font-family="monospace">RW</text>
    </g>
    <g class="l4" transform="translate(0, 92)">
      <rect x="0" y="0" width="580" height="68" rx="14" fill="#17253d" stroke="#38bdf8" stroke-width="2" />
      <text x="28" y="42" fill="#f8fafc" font-size="20" font-weight="600">COPY . /app (业务代码)</text>
      <text x="550" y="41" text-anchor="end" fill="#7dd3fc" font-size="15" font-family="monospace">RO · 12MB</text>
    </g>
    <g class="l3" transform="translate(0, 176)">
      <rect x="0" y="0" width="580" height="68" rx="14" fill="#17253d" stroke="#22d3ee" stroke-width="2" />
      <text x="28" y="42" fill="#f8fafc" font-size="20" font-weight="600">RUN npm ci (依赖缓存层)</text>
      <text x="550" y="41" text-anchor="end" fill="#67e8f9" font-size="15" font-family="monospace">RO · 148MB</text>
    </g>
    <g class="l2" transform="translate(0, 260)">
      <rect x="0" y="0" width="580" height="68" rx="14" fill="#131c2e" stroke="#818cf8" stroke-width="2" />
      <text x="28" y="42" fill="#f8fafc" font-size="20" font-weight="600">Node.js 22 Runtime</text>
      <text x="550" y="41" text-anchor="end" fill="#a5b4fc" font-size="15" font-family="monospace">RO · 52MB</text>
    </g>
    <g class="l1" transform="translate(0, 344)">
      <rect x="0" y="0" width="580" height="68" rx="14" fill="#131c2e" stroke="#64748b" stroke-width="2" />
      <text x="28" y="42" fill="#cbd5e1" font-size="20" font-weight="600">FROM alpine:3.20 (基础层)</text>
      <text x="550" y="41" text-anchor="end" fill="#94a3b8" font-size="15" font-family="monospace">RO · 7MB</text>
    </g>
  </g>
  <g transform="translate(720, 210)">
    <rect x="0" y="0" width="476" height="412" rx="22" fill="#111827" stroke="rgba(255,255,255,0.12)" stroke-width="1.5" />
    <text x="36" y="54" fill="#fb923c" font-size="15" font-family="monospace" font-weight="700">COPY-ON-WRITE (CoW)</text>
    <text x="36" y="114" fill="#f8fafc" font-size="22" font-weight="700">1. 多容器共享只读底层</text>
    <text x="36" y="150" fill="#94a3b8" font-size="17">启动 10 个实例无需重复拷贝 219MB 镜像</text>
    <text x="36" y="220" fill="#f8fafc" font-size="22" font-weight="700">2. 修改文件时按需复制</text>
    <text x="36" y="256" fill="#94a3b8" font-size="17">仅将变动文件提升至顶部 RW 层写入</text>
    <text x="36" y="326" fill="#f8fafc" font-size="22" font-weight="700">3. 构建缓存精准命中</text>
    <text x="36" y="362" fill="#94a3b8" font-size="17">改代码只重建顶部 12MB 业务层</text>
  </g>
</svg>`,
      },
    ],
  },
];
