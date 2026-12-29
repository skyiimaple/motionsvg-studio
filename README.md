<div align="center">

# MotionSVG Studio

AI 矢量 SVG 动画与多场景解说视频创作工作台 · Nuxt 3 + Vue 3 + `vork-ui`

[在线体验](https://svg.vorkweb.cn) · [快速上手](#快速上手) · [架构与脚本](#架构与工程详情) · [License](./LICENSE)

</div>

<br />

## 核心特性

- **双创作模式**：支持自然语言生成自包含 CSS `@keyframes` 单 SVG 动效（或上传静态 SVG 赋予动效），以及一键生成 3–5 幕分镜脚本、转场与同步字幕的多场景解说视频。
- **风格预设与模板广场**：内置 7 种视觉风格预设与 6 套可运行模板（`/gallery` 支持 SSR），无需配置 API Key 也可通过演示引擎体验完整编辑与导出。
- **沙箱舞台与精确时间轴**：基于 `<iframe sandbox="allow-scripts">` 与 Web Animations API 实现播放/暂停、0.5x–2x 倍速、Seek、多画布比例（`16:9` / `9:16` / `1:1` / `4:3`）与 `speechSynthesis` 旁白试听。
- **多模型统一代理与纯前端导出**：Nitro 服务端代理 Vork AI 网关 / OpenAI / Claude / Gemini / 自定义兼容接口；支持导出 `.svg`、独立 `.html` 播放器、`.vue` 组件、**WebM 视频**与 **GIF 动图**。

## 快速上手

```bash
pnpm install
pnpm dev      # 启动开发服务器（0.0.0.0:3000）
```

> 运行要求：Node.js `>= 22` / pnpm。可复制 [`.env.example`](./.env.example) 为 `.env` 配置模型密钥，或在页面右上角弹窗临时填写（仅存当前内存，不写入浏览器持久化存储）。

## 架构与工程详情

<details>
<summary>查看技术栈、目录结构与安全说明</summary>

<br />

- **技术栈**：Nuxt 3（`/` 工作台 CSR，`/gallery` 模板广场 SSR）、Nitro 服务端、Vue 3、[vork-ui](https://ui.vorkweb.cn)、Pinia、TypeScript、SCSS、`gifenc`。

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

- **安全机制**：所有 SVG 经 `src/utils/svg-sanitizer.ts` 白名单清洗并在沙箱 `iframe` 预览；服务端代理限流且拦截回环、内网与云 metadata 地址。

</details>

<details>
<summary>环境变量与常用脚本</summary>

<br />

| 变量名                   | 说明                                           | 必填 | 默认值 / 示例                   |
| ------------------------ | ---------------------------------------------- | ---- | ------------------------------- |
| `VORK_SERVER_API_BASE`   | Vork 统一 AI 网关与文件库基础地址              | 否   | `https://api.vorkweb.cn/api/v1` |
| `VORK_SERVER_AI_TOKEN`   | Vork 统一 AI 网关受限令牌（`vk_...`）          | 否   | 空                              |
| `VORK_SERVER_FILE_TOKEN` | Vork 文件库与云端项目发布令牌（`vp_live_...`） | 否   | 空                              |
| `VORK_ASSETS_BASE_URL`   | Vork 独立图床与产物直传服务地址                | 否   | `https://image.vorkweb.cn`      |
| `VORK_ASSETS_TOKEN`      | `vork-assets` 写入令牌（`svg/img/library`）    | 否   | 空（配置后导出产物优先直传）    |
| `OPENAI_API_KEY`         | OpenAI 官方或兼容接口密钥                      | 否   | 空                              |
| `ANTHROPIC_API_KEY`      | Claude (Anthropic) 密钥                        | 否   | 空                              |
| `GEMINI_API_KEY`         | Gemini (Google) 密钥                           | 否   | 空                              |

| 命令                | 说明                                             |
| ------------------- | ------------------------------------------------ |
| `pnpm dev`          | 启动 Nuxt 开发服务器（监听 `0.0.0.0:3000`）      |
| `pnpm build`        | 构建客户端与 Nitro 服务端产物到 `.output/`       |
| `pnpm preview`      | 预览生产构建结果                                 |
| `pnpm start`        | 启动 `.output/server/index.mjs`（端口 `3000`）   |
| `pnpm typecheck`    | 运行 `nuxt typecheck` 类型检查                   |
| `pnpm lint`         | 运行 ESLint 检查 `src/` 与 `server/`             |
| `pnpm test`         | 运行内置测试脚本（`node scripts/run-tests.mjs`） |
| `pnpm format:check` | 运行 Prettier 格式校验                           |

</details>

## 关联项目

- `vork-ui` · `vork-server` · `vork-assets`

## License

[MIT](./LICENSE)
