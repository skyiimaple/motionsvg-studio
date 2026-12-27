# MotionSVG Studio

基于 **Nuxt 3 + Vue 3 + TypeScript + `vork-ui`** 构建的 **AI 矢量 SVG 动画与多场景解说视频创作工作台**，输入自然语言即可生成可编辑、可实时预览并多格式导出的矢量动效作品。

- **线上地址**：<https://svg.vorkweb.cn>
- **运行要求**：Node.js `>= 22` / pnpm

## 核心特性

- **双创作模式**：
  - **单 SVG 动效**：通过自然语言生成自包含 CSS `@keyframes` 矢量动画，或上传静态 SVG 让 AI 自动拆分并赋予动效。
  - **多场景解说视频**：一键生成 3–5 幕分镜脚本、SVG 动画、转场效果（淡入淡出 / 左滑 / 缩放 / 硬切）与同步字幕，支持时间轴增删排序与单幕微调。
- **风格预设与模板广场**：内置 7 种视觉风格预设与 6 套可运行模板（`/gallery` 支持 SSR），无需配置 API Key 也可通过演示引擎体验完整编辑与导出流程。
- **沙箱舞台与精确时间轴**：基于 `<iframe sandbox="allow-scripts">` 与 Web Animations API 实现播放/暂停、0.5x–2x 倍速、进度条 Seek、多画布比例（`16:9` / `9:16` / `1:1` / `4:3`）与浏览器 `speechSynthesis` 旁白试听。
- **多模型统一接入（Nitro 服务端代理）**：支持通过 Vork 统一 AI 网关或 OpenAI / Claude (Anthropic) / Gemini (Google) / 自定义 OpenAI 兼容接口调用，无跨域问题；支持源码编辑、图层显隐与版本快照回退。
- **纯前端多格式导出**：支持导出 `.svg`、独立多场景 `.html` 播放器、`.vue` 组件，以及离屏渲染的 **WebM 视频**（`MediaRecorder`）与 **GIF 动图**（`gifenc`，可选烧录字幕条）。

## 技术栈与目录结构

- **框架**：Nuxt 3（`/` 工作台 CSR，`/gallery` 模板广场 SSR）+ Nitro 服务端
- **前端**：Vue 3 + [vork-ui](https://ui.vorkweb.cn) + Pinia + TypeScript + SCSS + `gifenc`
- **工程化**：ESLint 9 + Prettier + `nuxt typecheck`

```text
motionsvg-studio/
├── nuxt.config.ts              # 混合渲染规则、runtimeConfig、SCSS 注入与开发配置
├── server/                     # Nitro 服务端（LLM 代理、云端项目与环境探测）
│   ├── api/llm/                # config.get.ts / generate.post.ts / test.post.ts
│   └── utils/llm-provider.ts
└── src/
    ├── api/llm-client.ts       # 前端接口请求封装
    ├── components/             # 工作台组件（顶栏、侧栏、沙箱舞台、时间轴、配置/导出弹窗）
    ├── composables/            # 播放控制与全局轻提示
    ├── constants/              # 画布配置、风格预设、内置模板
    ├── pages/                  # index.vue（工作台）、gallery.vue（模板广场）
    ├── store/                  # Pinia 状态管理（project-store、llm-store）
    └── utils/                  # SVG XSS 清洗、沙箱运行时、提示词解析、演示与导出引擎
```

## 快速开始

### 1. 安装依赖

```bash
pnpm install
```

### 2. 配置环境变量（可选）

复制 [`.env.example`](./.env.example) 为 `.env` 并按需填入密钥（不配置也可在启动后于右上角弹窗临时输入，仅存当前内存）：

| 变量名                   | 说明                                           | 必填 | 默认值 / 示例                   |
| ------------------------ | ---------------------------------------------- | ---- | ------------------------------- |
| `VORK_SERVER_API_BASE`   | Vork 统一 AI 网关与文件库基础地址              | 否   | `https://api.vorkweb.cn/api/v1` |
| `VORK_SERVER_AI_TOKEN`   | Vork 统一 AI 网关受限令牌（`vk_...`）          | 否   | 空                              |
| `VORK_SERVER_FILE_TOKEN` | Vork 文件库与云端项目发布令牌（`vp_live_...`） | 否   | 空                              |
| `OPENAI_API_KEY`         | OpenAI 官方或兼容接口密钥                      | 否   | 空                              |
| `ANTHROPIC_API_KEY`      | Claude (Anthropic) 密钥                        | 否   | 空                              |
| `GEMINI_API_KEY`         | Gemini (Google) 密钥                           | 否   | 空                              |

### 3. 启动与构建

```bash
pnpm dev      # 启动开发服务器（0.0.0.0:3000）
pnpm build    # 构建生产产物到 .output/
pnpm start    # 启动 .output/server/index.mjs
```

## 常用脚本

| 命令                | 说明                                             |
| ------------------- | ------------------------------------------------ |
| `pnpm dev`          | 启动 Nuxt 开发服务器（监听 `0.0.0.0:3000`）      |
| `pnpm build`        | 构建客户端与 Nitro 服务端产物                    |
| `pnpm preview`      | 预览生产构建结果                                 |
| `pnpm start`        | 启动生产服务（端口 `3000`）                      |
| `pnpm typecheck`    | 运行 `nuxt typecheck` 类型检查                   |
| `pnpm lint`         | 运行 ESLint 检查 `src/` 与 `server/`             |
| `pnpm test`         | 运行内置测试脚本（`node scripts/run-tests.mjs`） |
| `pnpm format:check` | 运行 Prettier 格式校验                           |

## 安全说明

- 所有 AI 生成或上传的 SVG 均经 `src/utils/svg-sanitizer.ts` 白名单清洗，移除 `<script>`、`<iframe>`、`<foreignObject>`、`on*` 事件与 `javascript:` URI，并在 `<iframe sandbox="allow-scripts">` 中隔离预览。
- 页面临时填写的 API Key 仅保存在 Pinia 内存中，不写入 `localStorage` / `sessionStorage`。
- 服务端 LLM 代理限制请求体大小与频率，自定义 Base URL 强制公网 HTTPS 并拦截回环、内网与云 metadata 地址。

## 关联项目

- `vork-ui`：共享 Vue 3 组件库
- `vork-server`：提供统一 AI 网关、`motionsvg` 项目存储与文件库接口

## License

[MIT](./LICENSE)
