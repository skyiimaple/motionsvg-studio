# MotionSVG Studio

基于 **Nuxt 3 + Vue 3 + TypeScript + `vork-ui`** 构建的 **AI 矢量 SVG 动画与多场景解说视频创作工作台**，输入自然语言即可生成可编辑、可实时预览并多格式导出的矢量动效作品。

- **线上地址**：`https://svg.vorkweb.cn`
- **运行要求**：Node.js >= 22 / pnpm

## 核心功能

- **双创作模式**：
  - **单 SVG 动效**：通过自然语言生成自包含 CSS `@keyframes` 矢量动画，或上传静态 SVG 让 AI 自动拆分并赋予动效。
  - **多场景解说视频**：一键生成 3–5 幕分镜脚本、SVG 动画、转场效果（淡入淡出 / 左滑 / 缩放 / 硬切）与同步字幕，支持胶片时间轴增删排序与单幕微调。
- **风格预设与模板广场**：内置多种视觉风格预设与可运行模板（`/gallery` 模板广场支持 SSR），无需配置 API Key 也可通过内置演示引擎体验完整编辑与导出流程。
- **沙箱舞台与精确时间轴**：基于 `<iframe sandbox="allow-scripts">` 与 Web Animations API 实现播放/暂停、0.5x–2x 倍速、进度条拖拽（Seek）、画布比例切换（`16:9` / `9:16` / `1:1` / `4:3`）、背景切换及浏览器 `speechSynthesis` 旁白试听。
- **多模型统一接入（Nitro 服务端代理）**：通过 `server/api/llm/*` 统一转发 **Vork AI 网关 / OpenAI / Claude / Gemini / Kimi / GLM / DeepSeek / Qwen / 自定义 OpenAI 兼容接口**；支持源码编辑、图层显隐切换与对话版本快照回退。
- **云端项目与产物存储**：接入 `vork-server` 文件库与存储接口（`server/api/studio/*`），支持匿名访客会话持久化。
- **纯前端多格式导出**：导出 `.svg`、独立多场景 `.html` 播放器、`.vue` 单文件组件，以及基于离屏 `<canvas>` 的 **WebM 视频**（`MediaRecorder`）与 **GIF 动图**（`gifenc`，可选烧录字幕条）。

## 架构与目录结构

```text
motionsvg-studio/
├── nuxt.config.ts              # 混合渲染规则（/ CSR，/gallery SSR）、runtimeConfig 与 SCSS 注入
├── scripts/run-tests.mjs       # 单元测试执行入口
├── server/                     # Nitro 服务端（LLM 代理、vork-server 网关与存储接口）
│   ├── api/llm/                # config / generate / test 接口
│   ├── api/studio/             # 项目、消息与产物存储接口
│   └── utils/                  # LLM 路由、防刷限流、vork-gateway 与 storage 工具
└── src/
    ├── api/                    # 前端接口请求封装
    ├── components/             # 顶栏、侧栏、沙箱舞台、时间轴、配置与导出弹窗
    ├── composables/            # 播放控制与轻提示
    ├── constants/              # 画布配置、风格预设与内置模板
    ├── layouts/default.vue     # 公共布局壳
    ├── pages/                  # index.vue（工作台）、gallery.vue（模板广场）
    ├── store/                  # Pinia 状态管理
    ├── styles/                 # 全局 SCSS 变量与样式
    ├── types/                  # TypeScript 类型定义
    └── utils/                  # SVG XSS 清洗、沙箱运行时、提示词解析与导出引擎
```

## 技术栈

- **框架 / 运行时**：Nuxt 3（混合渲染）+ Nitro 服务端
- **前端**：Vue 3 (`<script setup lang="ts">`)、`vork-ui`、Pinia、TypeScript（严格模式）、SCSS、`gifenc`
- **工程化与测试**：ESLint 9、Prettier 3、`vue-tsc`、Node.js Test Runner

## 快速开始

### 1. 安装依赖

```bash
pnpm install
```

### 2. 配置环境变量（可选）

复制 [`.env.example`](./.env.example) 为 `.env`（`.env` 中的密钥优先于页面临时输入）：

| 变量名 | 说明 | 默认值 / 示例 |
| --- | --- | --- |
| `VORK_SERVER_API_BASE` | Vork 统一 AI 网关与存储接口基地址 | `https://api.vorkweb.cn/api/v1` |
| `VORK_SERVER_AI_TOKEN` | 托管免费通道使用的受限令牌（在 `vork-admin` 签发） | 空 |
| `VORK_SERVER_FREE_PLATFORM` / `VORK_SERVER_FREE_MODEL` | 默认免费通道的平台编码与模型 | 自动读取授权默认项 |
| `VORK_SERVER_FREE_ALLOWED_ORIGINS` | 免费通道允许的来源域名 | `https://svg.vorkweb.cn` |
| `VORK_SERVER_FREE_IP_RPM` / `VORK_SERVER_FREE_IP_DAILY_LIMIT` | 免费通道单 IP 限流阈值 | `5` 次/分、`30` 次/天 |
| `VORK_SERVER_FILE_TOKEN` | 云端项目/产物存储使用的发布令牌 | 空 |
| `STUDIO_SESSION_SECRET` | 匿名访客 Cookie 签名密钥 | 留空时基于令牌派生 |
| `OPENAI_API_KEY` / `OPENAI_BASE_URL` | OpenAI 密钥与地址 | `https://api.openai.com/v1` |
| `ANTHROPIC_API_KEY` / `ANTHROPIC_BASE_URL` | Claude 密钥与地址 | `https://api.anthropic.com` |
| `GEMINI_API_KEY` / `GEMINI_BASE_URL` | Gemini 密钥与地址 | `https://generativelanguage.googleapis.com/v1beta` |
| `KIMI_API_KEY` / `KIMI_BASE_URL` | Kimi（Moonshot）密钥与地址 | `https://api.moonshot.cn/v1` |
| `GLM_API_KEY` / `GLM_BASE_URL` | 智谱 GLM 密钥与地址 | `https://open.bigmodel.cn/api/paas/v4` |
| `DEEPSEEK_API_KEY` / `DEEPSEEK_BASE_URL` | DeepSeek 密钥与地址 | `https://api.deepseek.com/v1` |
| `QWEN_API_KEY` / `QWEN_BASE_URL` | 通义千问 DashScope 密钥与地址 | `https://dashscope.aliyuncs.com/compatible-mode/v1` |

也可不在 `.env` 中配置，启动后在页面右上角临时填入 API Key（仅保存在页面 Pinia 内存中，不写入 `localStorage`）。

### 3. 启动开发

```bash
pnpm dev
```

默认监听 `0.0.0.0:3000`，支持本机或局域网访问。

## 常用脚本

| 命令 | 说明 |
| --- | --- |
| `pnpm dev` | 启动 Nuxt 开发服务器（`0.0.0.0:3000`） |
| `pnpm build` | 构建客户端与 Nitro 服务端产物到 `.output/` |
| `pnpm preview` | 本地预览生产构建 |
| `pnpm start` | 启动 `.output/server/index.mjs` 生产服务（`0.0.0.0:3000`） |
| `pnpm typecheck` | 运行 `nuxt typecheck` 类型检查 |
| `pnpm lint` | 运行 ESLint 检查 `src/` 与 `server/` |
| `pnpm test` | 运行 `node scripts/run-tests.mjs` 单元测试 |
| `pnpm format:check` | 运行 Prettier 格式校验 |

## 安全说明

- 所有 AI 生成或用户上传的 SVG 均经 `src/utils/svg-sanitizer.ts` 清洗，移除 `<script>`、`<iframe>`、`<object>`、`<embed>`、`<foreignObject>`、`<link>`、`on*` 事件与 `javascript:` URI，并在 `<iframe sandbox="allow-scripts">` 中隔离预览。
- 前端页面填写的 API Key 仅驻留内存状态，不落盘到 `localStorage` / `sessionStorage`。
- `POST /api/llm/generate` 与 `POST /api/llm/test` 限制请求体大小与调用频率；客户端自带 Base URL 必须为公网 HTTPS，服务端校验 DNS 并拒绝回环、内网、链路本地与云 metadata 地址且不跟随重定向。
- 内置供应商密钥仅发往对应官方或 `*_BASE_URL` 地址；自定义接口必须由调用方自带 Key。

## 部署说明

- 执行 `pnpm build` 产出 `.output/`，通过 `pnpm start`（`node .output/server/index.mjs`）运行生产服务。

## 关联项目

- `vork-server`：提供统一 AI 网关与项目/产物云端存储接口
- `vork-admin`：签发 AI 网关令牌与文件发布令牌
- `vork-ui`：共享 Vue 3 组件库
