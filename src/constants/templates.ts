import type { IShowcaseTemplate } from '@/types/animation';
import { EXTRA_SHOWCASE_TEMPLATES, TEMPLATE_CATEGORIES } from '@/constants/templates-extra';
import { MORE_SHOWCASE_TEMPLATES } from '@/constants/templates-more';
import { BATCH_A_TEMPLATES } from '@/constants/templates-batch-a';
import { BATCH_B_TEMPLATES } from '@/constants/templates-batch-b';
import { BATCH_C_TEMPLATES } from '@/constants/templates-batch-c';
import { BATCH_D_TEMPLATES } from '@/constants/templates-batch-d';
import { VIDEO_BATCH_A_TEMPLATES } from '@/constants/templates-video-a';
import { VIDEO_BATCH_B_TEMPLATES } from '@/constants/templates-video-b';
import { VIDEO_BATCH_C_TEMPLATES } from '@/constants/templates-video-c';
import { VIDEO_BATCH_D_TEMPLATES } from '@/constants/templates-video-d';
import { VIDEO_4ACT_TEMPLATES } from '@/constants/templates-video-4act';
import { VIDEO_5ACT_TEMPLATES } from '@/constants/templates-video-5act';
import { VORK_ECOSYSTEM_TEMPLATE } from '@/constants/templates-video-vork';
import {
  VORK_SPACE_BACKDROP_TEMPLATE,
  VORK_SPACE_SYNC_FLOW_TEMPLATE,
} from '@/constants/templates-vork-space';

export { TEMPLATE_CATEGORIES };

export const SHOWCASE_TEMPLATES: IShowcaseTemplate[] = [
  VORK_ECOSYSTEM_TEMPLATE,
  VORK_SPACE_BACKDROP_TEMPLATE,
  VORK_SPACE_SYNC_FLOW_TEMPLATE,
  {
    id: 'llm-transformer-explainer',
    title: 'LLM Transformer 工作原理解说',
    description: '4 幕完整科普分镜：从分词嵌入、自注意力关联、多层特征演化到流式逐字生成。',
    prompt:
      '用 4 幕编辑部架构图风格动画完整拆解 LLM Transformer 工作原理：第 1 幕展示中文句子分词为 Token 与向量嵌入；第 2 幕展示 Self-Attention 连线与 Q×Kᵀ 权重热力图；第 3 幕展示多层 Transformer Block 残差演化；第 4 幕展示 Softmax 词表概率柱状图与流式逐字输出。',
    category: 'tech',
    mode: 'video',
    aspectRatio: '16:9',
    background: 'dark-grid',
    stylePreset: 'editorial-diagram',
    tags: ['多场景解说', 'AI 原理', '架构流图'],
    scenes: [
      {
        id: 'scene-llm-1',
        title: '01 · 文本分词与向量嵌入',
        durationMs: 4500,
        transition: 'fade',
        subtitle:
          '首先，大语言模型会将输入的自然语言句子拆分为最小语义单元 Token，并映射为高维向量。',
        stylePreset: 'editorial-diagram',
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes fadeSlideUp {
      0% { opacity: 0; transform: translateY(24px); }
      100% { opacity: 1; transform: translateY(0); }
    }
    @keyframes drawFlow {
      0% { stroke-dashoffset: 320; opacity: 0.2; }
      100% { stroke-dashoffset: 0; opacity: 1; }
    }
    @keyframes pulseDot {
      0%, 100% { transform: scale(1); opacity: 0.7; }
      50% { transform: scale(1.35); opacity: 1; }
    }
    .title-group { animation: fadeSlideUp 0.7s cubic-bezier(0.22, 1, 0.36, 1) both; }
    .prompt-box { animation: fadeSlideUp 0.7s 0.25s cubic-bezier(0.22, 1, 0.36, 1) both; }
    .flow-line { stroke-dasharray: 320; animation: drawFlow 1.1s 0.6s ease-out both; }
    .token-1 { animation: fadeSlideUp 0.55s 0.9s cubic-bezier(0.22, 1, 0.36, 1) both; }
    .token-2 { animation: fadeSlideUp 0.55s 1.1s cubic-bezier(0.22, 1, 0.36, 1) both; }
    .token-3 { animation: fadeSlideUp 0.55s 1.3s cubic-bezier(0.22, 1, 0.36, 1) both; }
    .token-4 { animation: fadeSlideUp 0.55s 1.5s cubic-bezier(0.22, 1, 0.36, 1) both; }
    .vec-group { animation: fadeSlideUp 0.65s 2.0s cubic-bezier(0.22, 1, 0.36, 1) both; }
    .pulse-node { transform-box: fill-box; transform-origin: center; animation: pulseDot 1.8s ease-in-out infinite; }
  </style>
  <defs>
    <linearGradient id="bgGrad1" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0f172a" />
      <stop offset="100%" stop-color="#111827" />
    </linearGradient>
    <linearGradient id="accentGrad1" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#6366f1" />
      <stop offset="100%" stop-color="#22d3ee" />
    </linearGradient>
  </defs>
  <rect width="1280" height="720" fill="url(#bgGrad1)" />
  <g stroke="rgba(148,163,184,0.08)" stroke-width="1">
    <line x1="0" y1="180" x2="1280" y2="180" />
    <line x1="0" y1="360" x2="1280" y2="360" />
    <line x1="0" y1="540" x2="1280" y2="540" />
    <line x1="320" y1="0" x2="320" y2="720" />
    <line x1="640" y1="0" x2="640" y2="720" />
    <line x1="960" y1="0" x2="960" y2="720" />
  </g>
  <g class="title-group">
    <rect x="88" y="64" width="156" height="32" rx="16" fill="rgba(99,102,241,0.18)" stroke="#6366f1" stroke-width="1.5" />
    <text x="166" y="85" text-anchor="middle" fill="#a5b4fc" font-size="14" font-family="sans-serif" font-weight="600">STEP 01 · TOKENIZE</text>
    <text x="88" y="142" fill="#f8fafc" font-size="40" font-family="sans-serif" font-weight="700">文本分词与向量嵌入</text>
  </g>
  <g class="prompt-box">
    <rect x="180" y="200" width="920" height="86" rx="16" fill="#1e293b" stroke="rgba(255,255,255,0.14)" stroke-width="1.5" />
    <text x="220" y="234" fill="#94a3b8" font-size="14" font-family="monospace">INPUT PROMPT</text>
    <text x="220" y="266" fill="#f1f5f9" font-size="26" font-family="sans-serif" font-weight="600">“人工智能 正在 重塑 矢量动画”</text>
    <circle class="pulse-node" cx="1055" cy="243" r="8" fill="#22d3ee" />
  </g>
  <g fill="none" stroke="url(#accentGrad1)" stroke-width="2.5">
    <path class="flow-line" d="M 320 286 C 320 330, 260 330, 260 368" />
    <path class="flow-line" d="M 520 286 C 520 330, 510 330, 510 368" />
    <path class="flow-line" d="M 740 286 C 740 330, 770 330, 770 368" />
    <path class="flow-line" d="M 940 286 C 940 330, 1020 330, 1020 368" />
  </g>
  <g class="token-1">
    <rect x="150" y="370" width="220" height="84" rx="14" fill="rgba(99,102,241,0.16)" stroke="#6366f1" stroke-width="2" />
    <text x="260" y="408" text-anchor="middle" fill="#f8fafc" font-size="22" font-family="sans-serif" font-weight="700">人工智能</text>
    <text x="260" y="436" text-anchor="middle" fill="#a5b4fc" font-size="14" font-family="monospace">ID: 48291</text>
  </g>
  <g class="token-2">
    <rect x="400" y="370" width="220" height="84" rx="14" fill="rgba(56,189,248,0.14)" stroke="#38bdf8" stroke-width="2" />
    <text x="510" y="408" text-anchor="middle" fill="#f8fafc" font-size="22" font-family="sans-serif" font-weight="700">正在</text>
    <text x="510" y="436" text-anchor="middle" fill="#7dd3fc" font-size="14" font-family="monospace">ID: 19302</text>
  </g>
  <g class="token-3">
    <rect x="660" y="370" width="220" height="84" rx="14" fill="rgba(34,211,238,0.14)" stroke="#22d3ee" stroke-width="2" />
    <text x="770" y="408" text-anchor="middle" fill="#f8fafc" font-size="22" font-family="sans-serif" font-weight="700">重塑</text>
    <text x="770" y="436" text-anchor="middle" fill="#67e8f9" font-size="14" font-family="monospace">ID: 77410</text>
  </g>
  <g class="token-4">
    <rect x="910" y="370" width="220" height="84" rx="14" fill="rgba(16,185,129,0.14)" stroke="#10b981" stroke-width="2" />
    <text x="1020" y="408" text-anchor="middle" fill="#f8fafc" font-size="22" font-family="sans-serif" font-weight="700">矢量动画</text>
    <text x="1020" y="436" text-anchor="middle" fill="#6ee7b7" font-size="14" font-family="monospace">ID: 61504</text>
  </g>
  <g class="vec-group">
    <rect x="150" y="495" width="980" height="106" rx="14" fill="#131823" stroke="rgba(255,255,255,0.12)" stroke-width="1.5" />
    <text x="184" y="532" fill="#94a3b8" font-size="14" font-family="monospace">EMBEDDING VECTORS (d_model = 4096)</text>
    <text x="184" y="568" fill="#a5b4fc" font-size="17" font-family="monospace">[ 0.82, -0.34, 0.91, 0.14, ... ]   [ 0.19, 0.67, -0.45, 0.88, ... ]   [ -0.71, 0.55, 0.62, 0.09, ... ]</text>
  </g>
</svg>`,
      },
      {
        id: 'scene-llm-2',
        title: '02 · 自注意力权重矩阵',
        durationMs: 4500,
        transition: 'slide-left',
        subtitle: '接着，Self-Attention 机制会计算任意两个词之间的语义关联强度，捕捉上下文依赖。',
        stylePreset: 'editorial-diagram',
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes popIn {
      0% { opacity: 0; transform: scale(0.88); }
      100% { opacity: 1; transform: scale(1); }
    }
    @keyframes beamFlow {
      0% { stroke-dashoffset: 480; opacity: 0.2; }
      100% { stroke-dashoffset: 0; opacity: 0.95; }
    }
    @keyframes cellGlow {
      0%, 100% { opacity: 0.55; }
      50% { opacity: 1; }
    }
    .hdr { animation: popIn 0.6s ease-out both; }
    .arc-strong { stroke-dasharray: 480; animation: beamFlow 1.2s 0.4s ease-out both; }
    .arc-mid { stroke-dasharray: 480; animation: beamFlow 1.2s 0.8s ease-out both; }
    .matrix-box { animation: popIn 0.7s 0.9s ease-out both; }
    .hot-cell { animation: cellGlow 1.6s ease-in-out infinite; }
  </style>
  <rect width="1280" height="720" fill="#0b0e14" />
  <g class="hdr">
    <rect x="88" y="64" width="196" height="32" rx="16" fill="rgba(34,211,238,0.16)" stroke="#22d3ee" stroke-width="1.5" />
    <text x="186" y="85" text-anchor="middle" fill="#67e8f9" font-size="14" font-family="sans-serif" font-weight="600">STEP 02 · ATTENTION</text>
    <text x="88" y="142" fill="#f8fafc" font-size="40" font-family="sans-serif" font-weight="700">自注意力上下文关联</text>
  </g>
  <g transform="translate(100, 210)">
    <rect x="0" y="0" width="168" height="64" rx="12" fill="#1e293b" stroke="#6366f1" stroke-width="2" />
    <text x="84" y="40" text-anchor="middle" fill="#f8fafc" font-size="22" font-weight="600">人工智能</text>
    <rect x="0" y="96" width="168" height="64" rx="12" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />
    <text x="84" y="136" text-anchor="middle" fill="#f8fafc" font-size="22" font-weight="600">正在</text>
    <rect x="0" y="192" width="168" height="64" rx="12" fill="#1e293b" stroke="#22d3ee" stroke-width="2" />
    <text x="84" y="232" text-anchor="middle" fill="#f8fafc" font-size="22" font-weight="600">重塑</text>
    <rect x="0" y="288" width="168" height="64" rx="12" fill="#1e293b" stroke="#10b981" stroke-width="2" />
    <text x="84" y="328" text-anchor="middle" fill="#f8fafc" font-size="22" font-weight="600">矢量动画</text>
    <path class="arc-strong" d="M 168 32 C 300 32, 300 224, 432 224" fill="none" stroke="#22d3ee" stroke-width="5" />
    <path class="arc-strong" d="M 168 32 C 310 32, 310 320, 432 320" fill="none" stroke="#6366f1" stroke-width="6" />
    <path class="arc-mid" d="M 168 224 C 300 224, 300 320, 432 320" fill="none" stroke="#10b981" stroke-width="4" />
    <path class="arc-mid" d="M 168 128 C 280 128, 280 224, 432 224" fill="none" stroke="#64748b" stroke-width="2" />
    <rect x="432" y="0" width="168" height="64" rx="12" fill="#1e293b" stroke="#6366f1" stroke-width="2" />
    <text x="516" y="40" text-anchor="middle" fill="#f8fafc" font-size="22" font-weight="600">人工智能</text>
    <rect x="432" y="96" width="168" height="64" rx="12" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />
    <text x="516" y="136" text-anchor="middle" fill="#f8fafc" font-size="22" font-weight="600">正在</text>
    <rect x="432" y="192" width="168" height="64" rx="12" fill="#1e293b" stroke="#22d3ee" stroke-width="2" />
    <text x="516" y="232" text-anchor="middle" fill="#f8fafc" font-size="22" font-weight="600">重塑</text>
    <rect x="432" y="288" width="168" height="64" rx="12" fill="#1e293b" stroke="#10b981" stroke-width="2" />
    <text x="516" y="328" text-anchor="middle" fill="#f8fafc" font-size="22" font-weight="600">矢量动画</text>
  </g>
  <g class="matrix-box" transform="translate(790, 210)">
    <rect x="0" y="0" width="380" height="352" rx="18" fill="#131823" stroke="rgba(255,255,255,0.14)" stroke-width="1.5" />
    <text x="28" y="38" fill="#94a3b8" font-size="14" font-family="monospace">ATTENTION HEATMAP (Q × Kᵀ)</text>
    <rect x="28" y="64" width="74" height="60" rx="8" fill="#6366f1" opacity="0.85" />
    <rect x="110" y="64" width="74" height="60" rx="8" fill="#334155" opacity="0.5" />
    <rect class="hot-cell" x="192" y="64" width="74" height="60" rx="8" fill="#22d3ee" />
    <rect class="hot-cell" x="274" y="64" width="74" height="60" rx="8" fill="#6366f1" />
    <rect x="28" y="134" width="74" height="60" rx="8" fill="#334155" opacity="0.6" />
    <rect x="110" y="134" width="74" height="60" rx="8" fill="#38bdf8" opacity="0.7" />
    <rect x="192" y="134" width="74" height="60" rx="8" fill="#334155" opacity="0.4" />
    <rect x="274" y="134" width="74" height="60" rx="8" fill="#334155" opacity="0.4" />
    <rect class="hot-cell" x="28" y="204" width="74" height="60" rx="8" fill="#22d3ee" />
    <rect x="110" y="204" width="74" height="60" rx="8" fill="#334155" opacity="0.5" />
    <rect x="192" y="204" width="74" height="60" rx="8" fill="#22d3ee" opacity="0.8" />
    <rect class="hot-cell" x="274" y="204" width="74" height="60" rx="8" fill="#10b981" />
    <rect class="hot-cell" x="28" y="274" width="74" height="60" rx="8" fill="#6366f1" />
    <rect x="110" y="274" width="74" height="60" rx="8" fill="#334155" opacity="0.35" />
    <rect class="hot-cell" x="192" y="274" width="74" height="60" rx="8" fill="#10b981" />
    <rect x="274" y="274" width="74" height="60" rx="8" fill="#10b981" opacity="0.85" />
  </g>
</svg>`,
      },
      {
        id: 'scene-llm-3',
        title: '03 · 多层网络特征提炼',
        durationMs: 4500,
        transition: 'zoom',
        subtitle: '经过数十层 Transformer Block 的残差传递与前馈变换，抽象语义表示被逐层提炼。',
        stylePreset: 'editorial-diagram',
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes riseIn {
      0% { opacity: 0; transform: translateY(20px); }
      100% { opacity: 1; transform: translateY(0); }
    }
    @keyframes packetRun {
      0% { stroke-dashoffset: 240; }
      100% { stroke-dashoffset: 0; }
    }
    @keyframes haloSpin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
    .hdr { animation: riseIn 0.6s ease-out both; }
    .layer-1 { animation: riseIn 0.6s 0.2s ease-out both; }
    .layer-2 { animation: riseIn 0.6s 0.55s ease-out both; }
    .layer-3 { animation: riseIn 0.6s 0.9s ease-out both; }
    .layer-4 { animation: riseIn 0.6s 1.25s ease-out both; }
    .wire { stroke-dasharray: 12 10; animation: packetRun 1.5s linear infinite; }
    .core-ring { transform-box: fill-box; transform-origin: center; animation: haloSpin 8s linear infinite; }
  </style>
  <rect width="1280" height="720" fill="#0d111a" />
  <g class="hdr">
    <rect x="88" y="64" width="212" height="32" rx="16" fill="rgba(99,102,241,0.18)" stroke="#6366f1" stroke-width="1.5" />
    <text x="194" y="85" text-anchor="middle" fill="#a5b4fc" font-size="14" font-family="sans-serif" font-weight="600">STEP 03 · DEEP BLOCKS</text>
    <text x="88" y="142" fill="#f8fafc" font-size="40" font-family="sans-serif" font-weight="700">多层前馈与残差演化</text>
  </g>
  <g stroke="#22d3ee" stroke-width="3" fill="none">
    <line class="wire" x1="300" y1="380" x2="380" y2="380" />
    <line class="wire" x1="560" y1="380" x2="640" y2="380" />
    <line class="wire" x1="820" y1="380" x2="900" y2="380" />
  </g>
  <g class="layer-1">
    <rect x="110" y="230" width="190" height="300" rx="18" fill="#171f30" stroke="#6366f1" stroke-width="2" />
    <text x="205" y="274" text-anchor="middle" fill="#a5b4fc" font-size="15" font-family="monospace">LAYER 01</text>
    <rect x="136" y="304" width="138" height="44" rx="10" fill="rgba(99,102,241,0.22)" />
    <text x="205" y="331" text-anchor="middle" fill="#f8fafc" font-size="15">LayerNorm</text>
    <rect x="136" y="366" width="138" height="60" rx="10" fill="rgba(34,211,238,0.18)" />
    <text x="205" y="402" text-anchor="middle" fill="#f8fafc" font-size="15">Multi-Head</text>
    <rect x="136" y="444" width="138" height="54" rx="10" fill="rgba(16,185,129,0.18)" />
    <text x="205" y="476" text-anchor="middle" fill="#f8fafc" font-size="15">MLP FFN</text>
  </g>
  <g class="layer-2">
    <rect x="380" y="230" width="180" height="300" rx="18" fill="#171f30" stroke="#38bdf8" stroke-width="2" />
    <text x="470" y="274" text-anchor="middle" fill="#7dd3fc" font-size="15" font-family="monospace">LAYER 12</text>
    <circle cx="470" cy="360" r="36" fill="rgba(56,189,248,0.18)" stroke="#38bdf8" stroke-width="2" />
    <circle class="core-ring" cx="470" cy="360" r="52" fill="none" stroke="#6366f1" stroke-width="2" stroke-dasharray="14 8" />
    <text x="470" y="456" text-anchor="middle" fill="#cbd5e1" font-size="16">句法结构建模</text>
  </g>
  <g class="layer-3">
    <rect x="640" y="230" width="180" height="300" rx="18" fill="#171f30" stroke="#22d3ee" stroke-width="2" />
    <text x="730" y="274" text-anchor="middle" fill="#67e8f9" font-size="15" font-family="monospace">LAYER 24</text>
    <circle cx="730" cy="360" r="36" fill="rgba(34,211,238,0.22)" stroke="#22d3ee" stroke-width="2" />
    <circle class="core-ring" cx="730" cy="360" r="52" fill="none" stroke="#22d3ee" stroke-width="2" stroke-dasharray="18 8" />
    <text x="730" y="456" text-anchor="middle" fill="#cbd5e1" font-size="16">逻辑与推理融合</text>
  </g>
  <g class="layer-4">
    <rect x="900" y="230" width="260" height="300" rx="18" fill="rgba(16,185,129,0.12)" stroke="#10b981" stroke-width="2" />
    <text x="1030" y="274" text-anchor="middle" fill="#6ee7b7" font-size="15" font-family="monospace">FINAL HIDDEN</text>
    <rect x="936" y="316" width="188" height="22" rx="11" fill="#10b981" opacity="0.85" />
    <rect x="936" y="354" width="144" height="22" rx="11" fill="#22d3ee" opacity="0.85" />
    <rect x="936" y="392" width="170" height="22" rx="11" fill="#6366f1" opacity="0.85" />
    <text x="1030" y="468" text-anchor="middle" fill="#f8fafc" font-size="17" font-weight="600">上下文语义已对齐</text>
  </g>
</svg>`,
      },
      {
        id: 'scene-llm-4',
        title: '04 · 概率预测与流式输出',
        durationMs: 4500,
        transition: 'fade',
        subtitle: '最终，输出头计算词表概率分布，并按采样策略逐个 Token 流畅吐出答案。',
        stylePreset: 'editorial-diagram',
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes barGrow {
      0% { transform: scaleX(0); }
      100% { transform: scaleX(1); }
    }
    @keyframes tokenShow {
      0% { opacity: 0; transform: translateY(10px); }
      100% { opacity: 1; transform: translateY(0); }
    }
    @keyframes caretBlink {
      0%, 49% { opacity: 1; }
      50%, 100% { opacity: 0; }
    }
    .bar { transform-box: fill-box; transform-origin: left center; animation: barGrow 0.9s 0.4s cubic-bezier(0.22, 1, 0.36, 1) both; }
    .t1 { animation: tokenShow 0.4s 1.2s both; }
    .t2 { animation: tokenShow 0.4s 1.7s both; }
    .t3 { animation: tokenShow 0.4s 2.2s both; }
    .t4 { animation: tokenShow 0.4s 2.7s both; }
    .caret { animation: caretBlink 0.9s infinite; }
  </style>
  <rect width="1280" height="720" fill="#0b0e14" />
  <rect x="88" y="64" width="218" height="32" rx="16" fill="rgba(16,185,129,0.18)" stroke="#10b981" stroke-width="1.5" />
  <text x="197" y="85" text-anchor="middle" fill="#6ee7b7" font-size="14" font-family="sans-serif" font-weight="600">STEP 04 · STREAMING</text>
  <text x="88" y="142" fill="#f8fafc" font-size="40" font-family="sans-serif" font-weight="700">概率分布与逐字生成</text>
  <g transform="translate(88, 210)">
    <rect x="0" y="0" width="520" height="360" rx="18" fill="#131823" stroke="rgba(255,255,255,0.12)" stroke-width="1.5" />
    <text x="32" y="44" fill="#94a3b8" font-size="15" font-family="monospace">NEXT TOKEN PROBABILITY (SOFTMAX)</text>
    <text x="32" y="106" fill="#f8fafc" font-size="20">“创作” 78.4%</text>
    <rect class="bar" x="32" y="120" width="410" height="24" rx="12" fill="#10b981" />
    <text x="32" y="190" fill="#cbd5e1" font-size="20">“工作” 13.1%</text>
    <rect class="bar" x="32" y="204" width="160" height="24" rx="12" fill="#22d3ee" />
    <text x="32" y="274" fill="#94a3b8" font-size="20">“设计” 6.2%</text>
    <rect class="bar" x="32" y="288" width="90" height="24" rx="12" fill="#6366f1" />
  </g>
  <g transform="translate(656, 210)">
    <rect x="0" y="0" width="536" height="360" rx="18" fill="#171e2e" stroke="#6366f1" stroke-width="2" />
    <text x="32" y="44" fill="#a5b4fc" font-size="15" font-family="monospace">STREAM OUTPUT</text>
    <g font-size="28" font-family="sans-serif" font-weight="700">
      <text class="t1" x="32" y="130" fill="#f8fafc">让灵感</text>
      <text class="t2" x="132" y="130" fill="#22d3ee">秒级</text>
      <text class="t3" x="202" y="130" fill="#f8fafc">变为</text>
      <text class="t4" x="272" y="130" fill="#10b981">矢量动画！</text>
    </g>
    <rect class="caret" x="424" y="104" width="4" height="32" rx="2" fill="#22d3ee" />
    <rect x="32" y="210" width="472" height="108" rx="12" fill="rgba(99,102,241,0.12)" stroke="rgba(99,102,241,0.35)" />
    <text x="56" y="256" fill="#cbd5e1" font-size="17">自回归循环：新生成的 Token 将立即拼接至</text>
    <text x="56" y="286" fill="#cbd5e1" font-size="17">输入序列末尾，继续预测下一个词。</text>
  </g>
</svg>`,
      },
    ],
  },
  {
    id: 'vector-logo-reveal',
    title: '矢量几何 Logo 描边入场',
    description: '极简几何描边动画 + 轨道粒子 + 品牌文字阶梯浮现，适合网站首屏与片头。',
    prompt:
      '设计一个深海蓝黑背景的极简科技风六边形 Logo 描边入场动画：外圈虚线轨道粒子匀速旋转，六边形蓝青渐变描边绘制完成后，内部白色波浪线平滑绘入，下方品牌大字带字距收紧动效优雅浮现。',
    category: 'brand',
    mode: 'svg',
    aspectRatio: '16:9',
    background: 'dark-grid',
    stylePreset: 'minimal-tech',
    tags: ['单 SVG 动效', 'Logo 入场', '描边'],
    scenes: [
      {
        id: 'scene-logo-1',
        title: '几何描边 Logo 入场',
        durationMs: 5000,
        transition: 'fade',
        subtitle: '',
        stylePreset: 'minimal-tech',
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes drawHex {
      0% { stroke-dashoffset: 680; opacity: 0.2; }
      100% { stroke-dashoffset: 0; opacity: 1; }
    }
    @keyframes drawWave {
      0% { stroke-dashoffset: 420; }
      100% { stroke-dashoffset: 0; }
    }
    @keyframes orbitSpin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
    @keyframes wordReveal {
      0% { opacity: 0; transform: translateY(20px); letter-spacing: 12px; }
      100% { opacity: 1; transform: translateY(0); letter-spacing: 4px; }
    }
    @keyframes tagReveal {
      0% { opacity: 0; transform: translateY(12px); }
      100% { opacity: 1; transform: translateY(0); }
    }
    .hex-stroke { stroke-dasharray: 680; animation: drawHex 1.6s cubic-bezier(0.22, 1, 0.36, 1) both; }
    .wave-stroke { stroke-dasharray: 420; animation: drawWave 1.4s 0.6s ease-out both; }
    .orbit { transform-box: fill-box; transform-origin: center; animation: orbitSpin 7s linear infinite; }
    .brand-title { animation: wordReveal 0.9s 1.2s cubic-bezier(0.22, 1, 0.36, 1) both; }
    .brand-sub { animation: tagReveal 0.7s 1.75s ease-out both; }
  </style>
  <defs>
    <linearGradient id="logoStroke" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#38bdf8" />
      <stop offset="50%" stop-color="#818cf8" />
      <stop offset="100%" stop-color="#22d3ee" />
    </linearGradient>
    <radialGradient id="logoGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="rgba(99,102,241,0.34)" />
      <stop offset="100%" stop-color="rgba(99,102,241,0)" />
    </radialGradient>
  </defs>
  <rect width="1280" height="720" fill="#090d16" />
  <circle cx="640" cy="285" r="240" fill="url(#logoGlow)" />
  <g class="orbit">
    <circle cx="640" cy="285" r="158" fill="none" stroke="rgba(56,189,248,0.28)" stroke-width="1.5" stroke-dasharray="10 10" />
    <circle cx="798" cy="285" r="7" fill="#22d3ee" />
    <circle cx="482" cy="285" r="5" fill="#818cf8" />
  </g>
  <polygon class="hex-stroke" points="640,175 735,230 735,340 640,395 545,340 545,230" fill="rgba(15,23,42,0.75)" stroke="url(#logoStroke)" stroke-width="5" stroke-linejoin="round" />
  <path class="wave-stroke" d="M 580 302 C 605 245, 625 330, 645 268 C 662 216, 682 320, 702 272" fill="none" stroke="#f8fafc" stroke-width="6" stroke-linecap="round" />
  <text class="brand-title" x="640" y="505" text-anchor="middle" fill="#f8fafc" font-size="52" font-family="sans-serif" font-weight="800">VECTORFLOW</text>
  <text class="brand-sub" x="640" y="554" text-anchor="middle" fill="#94a3b8" font-size="18" font-family="monospace">PURE CSS KEYFRAMES · INFINITE PRECISION</text>
</svg>`,
      },
    ],
  },
  {
    id: 'data-growth-dashboard',
    title: '数据新闻动态增长仪表盘',
    description: '错峰生长柱状图 + 折线趋势描边 + 实时呼吸信号灯，适合数据故事与汇报插图。',
    prompt:
      '绘制一张深色数据新闻风格的月度增长趋势仪表盘：6 根青色至暖橙渐变柱状图按月错峰向上生长，上方叠加明黄色折线平滑描边绘制，右上角配 +284.6% 同比增幅 KPI 卡片与暖橙呼吸脉冲信号灯。',
    category: 'data',
    mode: 'svg',
    aspectRatio: '16:9',
    background: 'dark-grid',
    stylePreset: 'data-journalism',
    tags: ['单 SVG 动效', '数据可视化', '图表'],
    scenes: [
      {
        id: 'scene-data-1',
        title: '动态增长趋势图表',
        durationMs: 6000,
        transition: 'fade',
        subtitle: '',
        stylePreset: 'data-journalism',
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes barRise {
      0% { transform: scaleY(0); opacity: 0.2; }
      100% { transform: scaleY(1); opacity: 1; }
    }
    @keyframes lineDraw {
      0% { stroke-dashoffset: 960; }
      100% { stroke-dashoffset: 0; }
    }
    @keyframes badgeSlide {
      0% { opacity: 0; transform: translateY(-16px); }
      100% { opacity: 1; transform: translateY(0); }
    }
    @keyframes beacon {
      0%, 100% { transform: scale(1); opacity: 0.9; }
      50% { transform: scale(1.6); opacity: 0.25; }
    }
    .bar { transform-box: fill-box; transform-origin: bottom center; }
    .b1 { animation: barRise 0.8s 0.2s cubic-bezier(0.22, 1, 0.36, 1) both; }
    .b2 { animation: barRise 0.8s 0.35s cubic-bezier(0.22, 1, 0.36, 1) both; }
    .b3 { animation: barRise 0.8s 0.5s cubic-bezier(0.22, 1, 0.36, 1) both; }
    .b4 { animation: barRise 0.8s 0.65s cubic-bezier(0.22, 1, 0.36, 1) both; }
    .b5 { animation: barRise 0.8s 0.8s cubic-bezier(0.22, 1, 0.36, 1) both; }
    .b6 { animation: barRise 0.8s 0.95s cubic-bezier(0.22, 1, 0.36, 1) both; }
    .trend { stroke-dasharray: 960; animation: lineDraw 1.6s 1.1s ease-out both; }
    .kpi { animation: badgeSlide 0.7s 1.7s ease-out both; }
    .beacon-ring { transform-box: fill-box; transform-origin: center; animation: beacon 1.8s ease-in-out infinite; }
  </style>
  <rect width="1280" height="720" fill="#0f172a" />
  <text x="96" y="102" fill="#f8fafc" font-size="38" font-family="sans-serif" font-weight="700">AI 创意工具月度活跃增长</text>
  <text x="96" y="138" fill="#94a3b8" font-size="18" font-family="monospace">Q1 – Q6 VECTOR MOTION ADOPTION INDEX</text>
  <g class="kpi" transform="translate(920, 74)">
    <rect x="0" y="0" width="264" height="82" rx="16" fill="#1e293b" stroke="#f97316" stroke-width="2" />
    <circle cx="34" cy="41" r="7" fill="#f97316" />
    <circle class="beacon-ring" cx="34" cy="41" r="14" fill="none" stroke="#f97316" stroke-width="2" />
    <text x="62" y="34" fill="#94a3b8" font-size="13" font-family="monospace">GROWTH YOY</text>
    <text x="62" y="64" fill="#f8fafc" font-size="28" font-family="sans-serif" font-weight="800">+284.6%</text>
  </g>
  <g stroke="rgba(148,163,184,0.16)" stroke-width="1">
    <line x1="96" y1="220" x2="1184" y2="220" />
    <line x1="96" y1="330" x2="1184" y2="330" />
    <line x1="96" y1="440" x2="1184" y2="440" />
    <line x1="96" y1="550" x2="1184" y2="550" stroke="rgba(148,163,184,0.35)" stroke-width="2" />
  </g>
  <g>
    <rect class="bar b1" x="150" y="430" width="96" height="120" rx="10" fill="#06b6d4" opacity="0.72" />
    <rect class="bar b2" x="320" y="385" width="96" height="165" rx="10" fill="#06b6d4" opacity="0.82" />
    <rect class="bar b3" x="490" y="340" width="96" height="210" rx="10" fill="#06b6d4" opacity="0.92" />
    <rect class="bar b4" x="660" y="290" width="96" height="260" rx="10" fill="#38bdf8" />
    <rect class="bar b5" x="830" y="235" width="96" height="315" rx="10" fill="#f97316" opacity="0.9" />
    <rect class="bar b6" x="1000" y="185" width="96" height="365" rx="10" fill="#f97316" />
  </g>
  <path class="trend" d="M 198 410 L 368 362 L 538 318 L 708 265 L 878 212 L 1048 158" fill="none" stroke="#fde047" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" />
  <g fill="#94a3b8" font-size="16" font-family="monospace" text-anchor="middle">
    <text x="198" y="592">JAN</text>
    <text x="368" y="592">FEB</text>
    <text x="538" y="592">MAR</text>
    <text x="708" y="592">APR</text>
    <text x="878" y="592">MAY</text>
    <text x="1048" y="592">JUN</text>
  </g>
</svg>`,
      },
    ],
  },
  {
    id: 'saas-launch-demo',
    title: 'SaaS 产品功能发布演示',
    description: '3 幕光标交互演示：界面点击高亮、自动化工作流连线点亮与发布收尾卡片。',
    prompt:
      '制作 3 幕 SaaS 产品功能发布演示动画：第 1 幕展示仿真浏览器窗口与白色光标移动点击「立即生成」按钮触发波纹与成功提示条；第 2 幕展示分镜编排→SVG 关键帧→WebM & GIF 三节点流水线依次点亮；第 3 幕展示多端格式悬浮胶囊收尾卡片。',
    category: 'product',
    mode: 'video',
    aspectRatio: '16:9',
    background: 'dark-grid',
    stylePreset: 'cursor-demo',
    tags: ['多场景解说', 'SaaS 演示', '光标动效'],
    scenes: [
      {
        id: 'scene-saas-1',
        title: '01 · 光标点击生成',
        durationMs: 4500,
        transition: 'fade',
        subtitle: '只需输入一句自然语言指令，点击智能生成按钮，工作台即刻开始构建。',
        stylePreset: 'cursor-demo',
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes cursorMove {
      0% { transform: translate(320px, 460px); }
      55% { transform: translate(860px, 340px); }
      70% { transform: translate(860px, 340px) scale(0.86); }
      85% { transform: translate(860px, 340px) scale(1); }
      100% { transform: translate(860px, 340px); }
    }
    @keyframes rippleClick {
      0%, 60% { opacity: 0; transform: scale(0.4); }
      72% { opacity: 0.9; transform: scale(1); }
      100% { opacity: 0; transform: scale(1.9); }
    }
    @keyframes toastPop {
      0%, 72% { opacity: 0; transform: translateY(20px); }
      100% { opacity: 1; transform: translateY(0); }
    }
    .cursor { animation: cursorMove 3.2s cubic-bezier(0.22, 1, 0.36, 1) both; }
    .ripple { transform-box: fill-box; transform-origin: center; animation: rippleClick 3.2s ease-out both; }
    .toast { animation: toastPop 0.6s 2.4s ease-out both; }
  </style>
  <rect width="1280" height="720" fill="#0b1120" />
  <rect x="160" y="96" width="960" height="528" rx="22" fill="#111827" stroke="rgba(255,255,255,0.14)" stroke-width="2" />
  <rect x="160" y="96" width="960" height="52" rx="22" fill="#1e293b" />
  <circle cx="202" cy="122" r="7" fill="#f43f5e" />
  <circle cx="228" cy="122" r="7" fill="#f59e0b" />
  <circle cx="254" cy="122" r="7" fill="#10b981" />
  <text x="640" y="128" text-anchor="middle" fill="#94a3b8" font-size="15" font-family="monospace">studio.motionsvg.app</text>
  <rect x="230" y="210" width="560" height="160" rx="16" fill="#0f172a" stroke="#3b82f6" stroke-width="1.5" />
  <text x="260" y="255" fill="#94a3b8" font-size="14" font-family="monospace">PROMPT INPUT</text>
  <text x="260" y="302" fill="#f1f5f9" font-size="24">“生成一套产品发布 3 幕解说动画”</text>
  <rect x="815" y="295" width="220" height="75" rx="14" fill="#3b82f6" />
  <text x="925" y="341" text-anchor="middle" fill="#ffffff" font-size="22" font-weight="700">立即生成 →</text>
  <circle class="ripple" cx="860" cy="340" r="34" fill="none" stroke="#93c5fd" stroke-width="3" />
  <g class="toast">
    <rect x="230" y="425" width="805" height="92" rx="14" fill="rgba(16,185,129,0.15)" stroke="#10b981" stroke-width="1.5" />
    <text x="268" y="479" fill="#6ee7b7" font-size="22" font-weight="600">✓ AI 正在编排 3 幕矢量分镜与旁白字幕...</text>
  </g>
  <g class="cursor">
    <polygon points="0,0 0,34 10,25 18,40 24,37 16,22 28,22" fill="#ffffff" stroke="#0f172a" stroke-width="2" />
  </g>
</svg>`,
      },
      {
        id: 'scene-saas-2',
        title: '02 · 自动化流水线点亮',
        durationMs: 4500,
        transition: 'slide-left',
        subtitle: '系统会自动完成脚本拆分、矢量图层绘制以及多格式媒体渲染准备。',
        stylePreset: 'cursor-demo',
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes nodeOn {
      0% { opacity: 0.3; transform: scale(0.92); }
      100% { opacity: 1; transform: scale(1); }
    }
    @keyframes wireDash {
      0% { stroke-dashoffset: 240; }
      100% { stroke-dashoffset: 0; }
    }
    .n1 { animation: nodeOn 0.5s 0.2s both; }
    .n2 { animation: nodeOn 0.5s 1.0s both; }
    .n3 { animation: nodeOn 0.5s 1.8s both; }
    .w1 { stroke-dasharray: 240; animation: wireDash 0.8s 0.5s both; }
    .w2 { stroke-dasharray: 240; animation: wireDash 0.8s 1.3s both; }
  </style>
  <rect width="1280" height="720" fill="#0b1120" />
  <text x="640" y="130" text-anchor="middle" fill="#f8fafc" font-size="38" font-weight="700">全自动创作流水线</text>
  <path class="w1" d="M 380 370 L 500 370" stroke="#3b82f6" stroke-width="5" />
  <path class="w2" d="M 780 370 L 900 370" stroke="#10b981" stroke-width="5" />
  <g class="n1">
    <rect x="120" y="260" width="260" height="220" rx="20" fill="#172033" stroke="#3b82f6" stroke-width="2.5" />
    <text x="250" y="340" text-anchor="middle" fill="#93c5fd" font-size="16" font-family="monospace">01 / SCRIPT</text>
    <text x="250" y="390" text-anchor="middle" fill="#f8fafc" font-size="24" font-weight="700">分镜编排</text>
  </g>
  <g class="n2">
    <rect x="500" y="260" width="280" height="220" rx="20" fill="#172033" stroke="#22d3ee" stroke-width="2.5" />
    <text x="640" y="340" text-anchor="middle" fill="#67e8f9" font-size="16" font-family="monospace">02 / VECTOR</text>
    <text x="640" y="390" text-anchor="middle" fill="#f8fafc" font-size="24" font-weight="700">SVG 关键帧</text>
  </g>
  <g class="n3">
    <rect x="900" y="260" width="260" height="220" rx="20" fill="#172033" stroke="#10b981" stroke-width="2.5" />
    <text x="1030" y="340" text-anchor="middle" fill="#6ee7b7" font-size="16" font-family="monospace">03 / EXPORT</text>
    <text x="1030" y="390" text-anchor="middle" fill="#f8fafc" font-size="24" font-weight="700">WebM &amp; GIF</text>
  </g>
</svg>`,
      },
      {
        id: 'scene-saas-3',
        title: '03 · 一键交付多端素材',
        durationMs: 4500,
        transition: 'zoom',
        subtitle: '无论是嵌入网页的轻量 SVG，还是直接发社媒的视频动图，都能一键导出。',
        stylePreset: 'cursor-demo',
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes heroIn {
      0% { opacity: 0; transform: scale(0.9); }
      100% { opacity: 1; transform: scale(1); }
    }
    @keyframes pillFloat {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-8px); }
    }
    .hero { transform-box: fill-box; transform-origin: center; animation: heroIn 0.8s cubic-bezier(0.22, 1, 0.36, 1) both; }
    .p1 { animation: pillFloat 2.4s ease-in-out infinite; }
    .p2 { animation: pillFloat 2.4s 0.4s ease-in-out infinite; }
    .p3 { animation: pillFloat 2.4s 0.8s ease-in-out infinite; }
  </style>
  <rect width="1280" height="720" fill="#0b1120" />
  <g class="hero">
    <text x="640" y="250" text-anchor="middle" fill="#f8fafc" font-size="56" font-weight="800">矢量动画 · 即刻上线</text>
    <text x="640" y="312" text-anchor="middle" fill="#94a3b8" font-size="22">一次生成，同时覆盖网页代码与短视频渠道</text>
    <g class="p1">
      <rect x="270" y="390" width="210" height="74" rx="37" fill="#1e293b" stroke="#3b82f6" stroke-width="2" />
      <text x="375" y="435" text-anchor="middle" fill="#93c5fd" font-size="22" font-weight="700">SVG / Vue</text>
    </g>
    <g class="p2">
      <rect x="535" y="390" width="210" height="74" rx="37" fill="#1e293b" stroke="#10b981" stroke-width="2" />
      <text x="640" y="435" text-anchor="middle" fill="#6ee7b7" font-size="22" font-weight="700">WebM 视频</text>
    </g>
    <g class="p3">
      <rect x="800" y="390" width="210" height="74" rx="37" fill="#1e293b" stroke="#22d3ee" stroke-width="2" />
      <text x="905" y="435" text-anchor="middle" fill="#67e8f9" font-size="22" font-weight="700">GIF 动图</text>
    </g>
  </g>
</svg>`,
      },
    ],
  },
  {
    id: 'chalkboard-prism-optics',
    title: '黑板科普：光的折射与三棱镜色散',
    description: '3 幕黑板手绘风物理科普：白光入射、三棱镜色散光谱与波长规律总结。',
    prompt:
      '用 3 幕墨绿黑板手绘风动画讲解光的折射与三棱镜色散：第 1 幕粉笔描边画出三棱镜与复合白光斜射入玻璃界面；第 2 幕白光穿过三棱镜后依次射出红橙黄绿紫光谱并标注波长；第 3 幕总结斯涅尔定律公式与波长越短偏折越大的核心规律。',
    category: 'edu',
    mode: 'video',
    aspectRatio: '16:9',
    background: 'midnight',
    stylePreset: 'chalkboard-lesson',
    tags: ['多场景解说', '黑板科普', '教育课件'],
    scenes: [
      {
        id: 'scene-prism-1',
        title: '01 · 白光入射玻璃界面',
        durationMs: 4500,
        transition: 'fade',
        subtitle: '一束复合白光从空气斜射向玻璃三棱镜，在界面处因传播速度变化而发生折射。',
        stylePreset: 'chalkboard-lesson',
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes chalkDraw {
      0% { stroke-dashoffset: 600; }
      100% { stroke-dashoffset: 0; }
    }
    @keyframes noteIn {
      0% { opacity: 0; transform: translateY(14px); }
      100% { opacity: 1; transform: translateY(0); }
    }
    .beam { stroke-dasharray: 600; animation: chalkDraw 1.5s 0.4s ease-out both; }
    .prism { stroke-dasharray: 900; animation: chalkDraw 1.2s ease-out both; }
    .note { animation: noteIn 0.7s 1.3s ease-out both; }
  </style>
  <rect width="1280" height="720" fill="#13241d" />
  <rect x="28" y="28" width="1224" height="664" rx="16" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="2" />
  <text x="84" y="106" fill="#fde047" font-size="38" font-weight="700">物理课堂：光的折射现象</text>
  <polygon class="prism" points="640,180 460,510 820,510" fill="rgba(134,239,172,0.08)" stroke="#86efac" stroke-width="4" stroke-linejoin="round" />
  <line class="beam" x1="170" y1="360" x2="548" y2="352" stroke="#f8fafc" stroke-width="7" stroke-linecap="round" />
  <line x1="480" y1="312" x2="620" y2="395" stroke="#94a3b8" stroke-width="2" stroke-dasharray="8 8" />
  <g class="note">
    <text x="200" y="328" fill="#f8fafc" font-size="22">复合白光（包含多种波长）</text>
    <text x="585" y="566" fill="#86efac" font-size="22">玻璃折射率 n ≈ 1.5</text>
  </g>
</svg>`,
      },
      {
        id: 'scene-prism-2',
        title: '02 · 三棱镜色散七彩光谱',
        durationMs: 5000,
        transition: 'fade',
        subtitle: '不同波长的色光折射率不同，红光偏折最小、紫光偏折最大，从而分散成七色光谱。',
        stylePreset: 'chalkboard-lesson',
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes rayShoot {
      0% { stroke-dashoffset: 520; opacity: 0.2; }
      100% { stroke-dashoffset: 0; opacity: 1; }
    }
    .r1 { stroke-dasharray: 520; animation: rayShoot 1.1s 0.3s ease-out both; }
    .r2 { stroke-dasharray: 520; animation: rayShoot 1.1s 0.45s ease-out both; }
    .r3 { stroke-dasharray: 520; animation: rayShoot 1.1s 0.6s ease-out both; }
    .r4 { stroke-dasharray: 520; animation: rayShoot 1.1s 0.75s ease-out both; }
    .r5 { stroke-dasharray: 520; animation: rayShoot 1.1s 0.9s ease-out both; }
  </style>
  <rect width="1280" height="720" fill="#13241d" />
  <rect x="28" y="28" width="1224" height="664" rx="16" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="2" />
  <text x="84" y="106" fill="#fde047" font-size="38" font-weight="700">色散原理：红光偏折最小 · 紫光偏折最大</text>
  <line x1="150" y1="370" x2="520" y2="352" stroke="#f8fafc" stroke-width="7" stroke-linecap="round" />
  <polygon points="620,175 430,520 810,520" fill="rgba(255,255,255,0.06)" stroke="#f8fafc" stroke-width="4" stroke-linejoin="round" />
  <g stroke-width="6" stroke-linecap="round">
    <line class="r1" x1="520" y1="352" x2="1080" y2="278" stroke="#ef4444" />
    <line class="r2" x1="520" y1="352" x2="1080" y2="328" stroke="#f97316" />
    <line class="r3" x1="520" y1="352" x2="1080" y2="378" stroke="#fde047" />
    <line class="r4" x1="520" y1="352" x2="1080" y2="428" stroke="#22c55e" />
    <line class="r5" x1="520" y1="352" x2="1080" y2="482" stroke="#a855f7" />
  </g>
  <text x="1104" y="285" fill="#fca5a5" font-size="20">红 700nm</text>
  <text x="1104" y="488" fill="#d8b4fe" font-size="20">紫 400nm</text>
</svg>`,
      },
      {
        id: 'scene-prism-3',
        title: '03 · 波长与折射率公式总结',
        durationMs: 4500,
        transition: 'slide-left',
        subtitle: '记住核心规律：波长越短，介质折射率越大，偏折角也随之增大。',
        stylePreset: 'chalkboard-lesson',
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    @keyframes boxShow {
      0% { opacity: 0; transform: translateY(18px); }
      100% { opacity: 1; transform: translateY(0); }
    }
    .card-a { animation: boxShow 0.7s 0.2s ease-out both; }
    .card-b { animation: boxShow 0.7s 0.7s ease-out both; }
  </style>
  <rect width="1280" height="720" fill="#13241d" />
  <rect x="28" y="28" width="1224" height="664" rx="16" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="2" />
  <text x="84" y="112" fill="#fde047" font-size="38" font-weight="700">核心结论与斯涅尔定律</text>
  <g class="card-a">
    <rect x="120" y="190" width="1040" height="160" rx="18" fill="rgba(255,255,255,0.05)" stroke="#86efac" stroke-width="2" />
    <text x="640" y="264" text-anchor="middle" fill="#f8fafc" font-size="40" font-family="monospace">n₁ · sin(θ₁) = n₂ · sin(θ₂)</text>
    <text x="640" y="314" text-anchor="middle" fill="#86efac" font-size="20">折射角随介质折射率 n₂ 增大而明显偏移</text>
  </g>
  <g class="card-b">
    <rect x="120" y="395" width="1040" height="150" rx="18" fill="rgba(253,224,71,0.08)" stroke="#fde047" stroke-width="2" />
    <text x="640" y="462" text-anchor="middle" fill="#fde047" font-size="30" font-weight="700">波长 λ ↓  ⇒  折射率 n ↑  ⇒  偏折角 ↑</text>
    <text x="640" y="508" text-anchor="middle" fill="#e2e8f0" font-size="20">牛顿 1666 年三棱镜实验揭示了白光的复色本质</text>
  </g>
</svg>`,
      },
    ],
  },
  {
    id: 'ai-thinking-loader',
    title: 'AI 思考状态微交互加载器',
    description: '高帧率同心环脉冲与轨道节点，适合网页/App 作为轻量级 UI 加载组件导出。',
    prompt:
      '生成一个 1:1 方形霓虹赛博风 AI 思考状态加载动画：深紫黑径向背景中，青色外环顺时针旋转、品红内环逆向旋转并各带发光轨道节点，中心 AI 核心圆呼吸脉动，底部配等宽字体状态提示。',
    category: 'loader',
    mode: 'svg',
    aspectRatio: '1:1',
    background: 'dark-grid',
    stylePreset: 'neon-cyber',
    tags: ['单 SVG 动效', 'UI 加载器', '赛博霓虹'],
    scenes: [
      {
        id: 'scene-loader-1',
        title: 'AI 核心脉冲加载器',
        durationMs: 4000,
        transition: 'fade',
        subtitle: '',
        stylePreset: 'neon-cyber',
        svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800">
  <style>
    @keyframes spinCw {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
    @keyframes spinCcw {
      0% { transform: rotate(360deg); }
      100% { transform: rotate(0deg); }
    }
    @keyframes coreBreath {
      0%, 100% { transform: scale(0.92); opacity: 0.8; }
      50% { transform: scale(1.1); opacity: 1; }
    }
    .ring-outer { transform-box: fill-box; transform-origin: center; animation: spinCw 4s linear infinite; }
    .ring-mid { transform-box: fill-box; transform-origin: center; animation: spinCcw 3s linear infinite; }
    .core { transform-box: fill-box; transform-origin: center; animation: coreBreath 2s ease-in-out infinite; }
  </style>
  <defs>
    <radialGradient id="cyberBg" cx="50%" cy="50%" r="55%">
      <stop offset="0%" stop-color="#1e1138" />
      <stop offset="100%" stop-color="#070510" />
    </radialGradient>
  </defs>
  <rect width="800" height="800" fill="url(#cyberBg)" />
  <g class="ring-outer">
    <circle cx="400" cy="400" r="210" fill="none" stroke="#22d3ee" stroke-width="5" stroke-dasharray="140 60" stroke-linecap="round" />
    <circle cx="610" cy="400" r="10" fill="#22d3ee" />
  </g>
  <g class="ring-mid">
    <circle cx="400" cy="400" r="150" fill="none" stroke="#d946ef" stroke-width="5" stroke-dasharray="90 50" stroke-linecap="round" />
    <circle cx="400" cy="250" r="9" fill="#d946ef" />
  </g>
  <g class="core">
    <circle cx="400" cy="400" r="78" fill="rgba(217,70,239,0.22)" stroke="#f0abfc" stroke-width="3" />
    <text x="400" y="409" text-anchor="middle" fill="#f8fafc" font-size="26" font-family="monospace" font-weight="700">AI</text>
  </g>
  <text x="400" y="690" text-anchor="middle" fill="#a5f3fc" font-size="20" font-family="monospace">SYNTHESIZING MOTION...</text>
</svg>`,
      },
    ],
  },
  ...EXTRA_SHOWCASE_TEMPLATES,
  ...MORE_SHOWCASE_TEMPLATES,
  ...BATCH_A_TEMPLATES,
  ...BATCH_B_TEMPLATES,
  ...BATCH_C_TEMPLATES,
  ...BATCH_D_TEMPLATES,
  ...VIDEO_BATCH_A_TEMPLATES,
  ...VIDEO_BATCH_B_TEMPLATES,
  ...VIDEO_BATCH_C_TEMPLATES,
  ...VIDEO_BATCH_D_TEMPLATES,
  ...VIDEO_4ACT_TEMPLATES,
  ...VIDEO_5ACT_TEMPLATES,
];
