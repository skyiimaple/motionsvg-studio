import { defineNuxtConfig } from 'nuxt/config';

export default defineNuxtConfig({
  compatibilityDate: '2025-03-01',
  devtools: { enabled: false },
  devServer: {
    host: '0.0.0.0',
    port: 3000,
  },
  srcDir: 'src/',
  serverDir: 'server',
  modules: ['@pinia/nuxt'],
  css: ['vork-ui/style.css', '@/styles/index.scss'],
  build: {
    transpile: ['vork-ui'],
  },
  typescript: {
    strict: true,
    typeCheck: false,
  },
  routeRules: {
    '/': { ssr: false },
    '/gallery': { ssr: true },
  },
  runtimeConfig: {
    vorkServerApiBase: process.env.VORK_SERVER_API_BASE ?? 'https://api.vorkweb.cn/api/v1',
    vorkServerAiToken: process.env.VORK_SERVER_AI_TOKEN ?? '',
    vorkServerFileToken: process.env.VORK_SERVER_FILE_TOKEN ?? '',
    vorkAssetsBaseUrl: process.env.VORK_ASSETS_BASE_URL ?? 'https://image.vorkweb.cn',
    vorkAssetsToken: process.env.VORK_ASSETS_TOKEN ?? '',
    studioSessionSecret: process.env.STUDIO_SESSION_SECRET ?? '',
    vorkServerFreePlatform: process.env.VORK_SERVER_FREE_PLATFORM ?? '',
    vorkServerFreeModel: process.env.VORK_SERVER_FREE_MODEL ?? '',
    openaiApiKey: process.env.OPENAI_API_KEY ?? '',
    openaiBaseUrl: process.env.OPENAI_BASE_URL ?? 'https://api.openai.com/v1',
    anthropicApiKey: process.env.ANTHROPIC_API_KEY ?? '',
    anthropicBaseUrl: process.env.ANTHROPIC_BASE_URL ?? 'https://api.anthropic.com',
    geminiApiKey: process.env.GEMINI_API_KEY ?? '',
    geminiBaseUrl:
      process.env.GEMINI_BASE_URL ?? 'https://generativelanguage.googleapis.com/v1beta',
    kimiApiKey: process.env.KIMI_API_KEY ?? '',
    kimiBaseUrl: process.env.KIMI_BASE_URL ?? 'https://api.moonshot.cn/v1',
    glmApiKey: process.env.GLM_API_KEY ?? '',
    glmBaseUrl: process.env.GLM_BASE_URL ?? 'https://open.bigmodel.cn/api/paas/v4',
    deepseekApiKey: process.env.DEEPSEEK_API_KEY ?? '',
    deepseekBaseUrl: process.env.DEEPSEEK_BASE_URL ?? 'https://api.deepseek.com/v1',
    qwenApiKey: process.env.QWEN_API_KEY ?? '',
    qwenBaseUrl: process.env.QWEN_BASE_URL ?? 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    public: {
      vorkAssetsBaseUrl: process.env.VORK_ASSETS_BASE_URL ?? 'https://image.vorkweb.cn',
    },
  },
  vite: {
    css: {
      preprocessorOptions: {
        scss: {
          additionalData: '@use "@/styles/variables" as *;\n',
        },
      },
    },
  },
  app: {
    head: {
      htmlAttrs: { lang: 'zh-CN', 'data-theme': 'dark' },
      title: 'MotionSVG Studio — AI SVG 动画与解说视频工作台',
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
      meta: [
        {
          name: 'theme-color',
          content: '#f97316',
        },
        {
          name: 'description',
          content:
            '输入自然语言即可生成矢量 SVG 动画与多场景解说视频，支持实时时间轴预览、风格预设与 SVG/HTML/Vue/WebM/GIF 导出。',
        },
      ],
    },
  },
});
