# MotionSVG Studio

一个基于 **Nuxt 3 + Vue 3 + TypeScript** 构建的 **AI 矢量 SVG 动画与多场景解说视频创作工作台**，输入自然语言即可生成可编辑、可实时预览并多格式导出的矢量动效作品。

---

## 核心特性

- **双创作模式**：
  - **单 SVG 动效**：用自然语言生成自包含 CSS `@keyframes` 矢量动画；支持上传静态 SVG，让 AI 自动拆分并赋予动效。
  - **多场景解说视频**：一键生成 3–5 幕分镜脚本、SVG 动画、转场效果（淡入淡出 / 左滑 / 缩放 / 硬切）与同步字幕，支持胶片时间轴增删排序与单幕微调。
- **风格预设与模板广场**：内置 7 种视觉风格预设与 6 套可运行模板（`/gallery` 模板广场支持 SSR），无需配置 API Key 也可通过内置演示引擎体验完整编辑与导出流程。
- **沙箱舞台与精确时间轴**：基于 `<iframe sandbox="allow-scripts">` 与 Web Animations API 实现播放/暂停、0.5x–2x 倍速、进度条拖拽（Seek）、画布比例切换（`16:9` / `9:16` / `1:1` / `4:3`）、背景切换以及浏览器 `speechSynthesis` 旁白试听。
- **多模型统一接入（Nitro 服务端代理）**：通过 `server/api/llm/*` 统一转发 **OpenAI / Claude (Anthropic) / Gemini (Google) / 自定义 OpenAI 兼容接口**，无跨域问题；支持代码源码编辑、图层显隐切换与对话版本快照回退。
- **纯前端多格式导出**：
  - 代码导出：`.svg`、独立多场景 `.html` 播放器、`.vue` 单文件组件及一键复制。
  - 视频 / 动图导出：离屏逐帧冻结 SVG 计算样式并绘制到 `<canvas>`，支持导出 **WebM 视频**（`MediaRecorder`）与 **GIF 动图**（`gifenc`），可选烧录底部字幕条。

---

## 技术栈与架构

- **框架**：Nuxt 3（混合渲染：`/` 工作台 CSR，`/gallery` 模板广场 SSR）+ Nitro 服务端
- **前端**：Vue 3 (`<script setup lang="ts">`) + [vork-ui](https://ui.vorkweb.cn/) 组件库（Warm Studio × Obsidian 双主题）+ Pinia + TypeScript（严格模式）+ SCSS + `gifenc`
- **工程规范**：ESLint 9 + Prettier + `vue-tsc`

```text
motionsvg-studio/
├── nuxt.config.ts              # 混合渲染规则、runtimeConfig、SCSS 变量注入与 devServer 配置
├── server/                     # Nitro 服务端（LLM 代理与环境状态探测）
│   ├── api/llm/
│   │   ├── config.get.ts       # GET  /api/llm/config
│   │   ├── generate.post.ts    # POST /api/llm/generate
│   │   └── test.post.ts        # POST /api/llm/test
│   └── utils/llm-provider.ts
└── src/
    ├── api/llm-client.ts       # 前端接口请求封装
    ├── components/             # 工作台组件（顶栏、侧栏、沙箱舞台、时间轴、配置/导出弹窗）
    ├── composables/            # 播放控制与全局轻提示
    ├── constants/              # 画布配置、风格预设、6 套内置模板
    ├── layouts/default.vue     # 公共布局壳
    ├── pages/                  # index.vue（工作台）、gallery.vue（模板广场）
    ├── store/                  # Pinia 状态管理（project-store、llm-store）
    ├── styles/                 # 全局 SCSS 变量与样式
    ├── types/                  # TypeScript 类型定义
    └── utils/                  # SVG XSS 清洗、沙箱运行时、提示词解析、演示引擎、导出引擎
```

---

## 快速开始

### 1. 安装依赖

```bash
pnpm install
```

### 2. 配置环境变量（可选）

如需在服务端预设大模型密钥，可复制 `.env.example` 为 `.env`：

```bash
cp .env.example .env
```

按需填入对应供应商密钥（如 `OPENAI_API_KEY`、`ANTHROPIC_API_KEY`、`GEMINI_API_KEY`）；也可以不在 `.env` 中配置，直接在启动后于界面右上角「演示模式 / API」弹窗中临时填入（密钥仅保存在当前页面 Pinia 内存中，不会写入 `localStorage`）。

### 3. 启动开发服务（支持局域网访问）

```bash
pnpm dev
```

默认监听 `0.0.0.0:3000`，可通过本机 `http://localhost:3000` 或同一局域网下的主机 IP 访问。

### 4. 生产构建与启动

```bash
pnpm build
pnpm start
```

---

## 常用脚本

| 命令 | 说明 |
| :--- | :--- |
| `pnpm dev` | 启动 Nuxt 开发服务器（监听 `0.0.0.0:3000`） |
| `pnpm build` | 构建客户端与 Nitro 服务端产物到 `.output/` |
| `pnpm start` | 启动 `.output/server/index.mjs` 生产服务（端口 `3000`） |
| `pnpm typecheck` | 运行 `nuxt typecheck` 类型检查 |
| `pnpm lint` | 运行 ESLint 检查 `src/` 与 `server/` |
| `pnpm format:check` | 运行 Prettier 格式校验 |

---

## 安全说明

- 所有 AI 生成或用户上传的 SVG 均通过 `src/utils/svg-sanitizer.ts` 进行清洗，移除 `<script>`、`<iframe>`、`<object>`、`<embed>`、`<foreignObject>`、`<link>`、`on*` 事件属性与 `javascript:` URI，并在 `<iframe sandbox="allow-scripts">` 中隔离预览。
- 前端页面填写的 API Key 仅存储在内存状态中，不落盘到 `localStorage` / `sessionStorage`。
- `POST /api/llm/generate` 与 `POST /api/llm/test` 会限制请求体大小和调用频率。客户端自带的 Base URL 必须是公网 HTTPS，服务端会解析 DNS 并拒绝回环、内网、链路本地和云 metadata 地址，同时拒绝跟随重定向。
- 服务端环境变量中的 OpenAI / Anthropic / Gemini 密钥只会发往对应的官方或 `*_BASE_URL` 配置地址。自定义接口必须使用调用方自己的 API Key，不会回退到 `OPENAI_API_KEY`。
