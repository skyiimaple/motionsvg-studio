<template>
  <div class="creation-shell">
    <aside class="tool-rail" aria-label="生成工具导航">
      <div class="tool-rail__section-title">生成工具</div>
      <nav class="tool-rail__list">
        <button
          v-for="tool in CREATION_TOOLS"
          :key="tool.id"
          type="button"
          class="tool-rail__item"
          :class="{ 'tool-rail__item--active': activeToolId === tool.id }"
          @click="handleSelectTool(tool)"
        >
          <span class="tool-rail__icon">
            <VIcon :name="tool.icon" :size="16" />
          </span>
          <span class="tool-rail__label">{{ tool.label }}</span>
          <span v-if="tool.tag" class="tool-rail__tag">{{ tool.tag }}</span>
        </button>
      </nav>
    </aside>

    <div ref="scrollContainerRef" class="creation-scroll">
      <div class="creation-ambient" aria-hidden="true"></div>

      <section class="creation-main" aria-label="AI 动效创作中心">
        <header class="hero-block">
          <div class="hero-top-row">
            <span class="hero-pill">
              <span class="hero-pill__dot"></span>
              <span>{{ activeTool.badge }}</span>
            </span>
            <button type="button" class="resume-pill" @click="handleResumeWorkspace">
              <span>继续当前作品：{{ projectStore.project.title }}</span>
              <VIcon name="arrow-right" :size="14" />
            </button>
          </div>

          <h1 class="hero-title">
            <span>{{ activeTool.titleLead }}</span>
            <span class="hero-title__accent">{{ activeTool.titleHighlight }}</span>
          </h1>
          <p class="hero-subtitle">{{ activeTool.subtitle }}</p>

          <div class="hero-mode-switch">
            <VSegmented
              :model-value="projectStore.project.mode"
              :options="modeOptions"
              size="sm"
              @update:model-value="handleModeChange"
            />
          </div>
        </header>

        <div class="composer-shell">
          <VAiComposer
            v-model="promptText"
            :placeholder="composerPlaceholder"
            :streaming="projectStore.isGenerating"
            :rows="5"
            send-label="开始创作"
            stop-label="停止生成"
            @submit="handleSubmitPrompt"
            @stop="projectStore.cancelGeneration()"
          >
            <template #toolbar-left>
              <div class="composer-pills">
                <div class="pill-select">
                  <VSelect
                    :model-value="projectStore.project.stylePreset"
                    :options="styleOptions"
                    size="sm"
                    @update:model-value="handleStyleChange"
                  />
                </div>

                <div class="pill-select pill-select--narrow">
                  <VSelect
                    :model-value="projectStore.project.aspectRatio"
                    :options="ratioOptions"
                    size="sm"
                    @update:model-value="handleRatioChange"
                  />
                </div>

                <div
                  v-if="projectStore.project.mode === 'video'"
                  class="pill-select pill-select--compact"
                >
                  <VSelect v-model="targetSceneCount" :options="sceneCountOptions" size="sm" />
                </div>

                <template v-else>
                  <input
                    ref="fileInputRef"
                    type="file"
                    accept=".svg,image/svg+xml"
                    class="hidden-file-input"
                    @change="handleSvgFileSelected"
                  />
                  <VButton
                    v-if="!projectStore.uploadedSvg"
                    size="sm"
                    variant="outline"
                    icon="upload"
                    @click="triggerFilePicker"
                  >
                    上传 SVG
                  </VButton>
                  <VButton
                    v-else
                    size="sm"
                    variant="ghost"
                    @click="projectStore.setUploadedSvg(null)"
                  >
                    已附加 SVG（清除）
                  </VButton>
                </template>

                <button type="button" class="model-chip" @click="llmStore.openSettingsModal()">
                  <VIcon name="cpu" :size="14" />
                  <span class="model-chip__text">{{ activeModelBadge }}</span>
                  <span
                    class="model-chip__dot"
                    :class="
                      llmStore.hasActiveCredentials
                        ? 'model-chip__dot--ready'
                        : 'model-chip__dot--warn'
                    "
                  ></span>
                </button>
              </div>
            </template>
          </VAiComposer>

          <div class="quick-prompts-row">
            <VAiPrompts :items="quickPromptItems" layout="wrap" @select="handleQuickPromptSelect" />
          </div>
        </div>

        <div class="metrics-strip" aria-label="能力概览">
          <div class="metric-item">
            <strong class="metric-item__value">{{ SHOWCASE_TEMPLATES.length }}+</strong>
            <span class="metric-item__label">精选 Demo 模板</span>
          </div>
          <div class="metric-item">
            <strong class="metric-item__value">{{ STYLE_PRESETS.length }} 种</strong>
            <span class="metric-item__label">内置视觉格调</span>
          </div>
          <div class="metric-item">
            <strong class="metric-item__value">SVG / WebM / GIF</strong>
            <span class="metric-item__label">多端高清导出</span>
          </div>
        </div>

        <section
          v-if="projectStore.cloudStorageEnabled && projectStore.cloudProjects.length > 0"
          class="cloud-section"
          aria-label="我的云端作品"
        >
          <div class="gallery-section__head">
            <div>
              <h2 class="gallery-section__title">我的云端作品</h2>
              <p class="gallery-section__desc">
                已自动同步对话历史与生成结果到云端文件库，点击继续编辑。
              </p>
            </div>
            <VButton
              size="sm"
              variant="ghost"
              icon="refresh-cw"
              @click="projectStore.refreshCloudProjects()"
            >
              刷新
            </VButton>
          </div>

          <div class="cloud-grid">
            <article
              v-for="item in projectStore.cloudProjects"
              :key="item.id"
              class="cloud-card"
              @click="handleOpenCloudProject(item.id)"
            >
              <div class="cloud-card__top">
                <h3 class="cloud-card__title">{{ item.title }}</h3>
                <span class="demo-card__style-tag">
                  {{ item.mode === 'video' ? `${item.sceneCount} 幕` : '单 SVG' }}
                </span>
              </div>
              <div class="cloud-card__meta">
                <span>{{ item.messageCount }} 条对话</span>
                <span>{{ item.artifactCount }} 个导出</span>
                <span>{{ formatCloudUpdatedAt(item.updatedAt) }}</span>
              </div>
              <div class="cloud-card__actions" @click.stop>
                <button
                  type="button"
                  class="demo-card__copy-btn"
                  @click="handleOpenCloudProject(item.id)"
                >
                  <VIcon name="play" :size="12" />
                  <span>打开</span>
                </button>
                <button
                  type="button"
                  class="demo-card__copy-btn cloud-card__delete-btn"
                  @click="handleDeleteCloudProject(item.id, item.title)"
                >
                  <VIcon name="trash-2" :size="12" />
                  <span>删除</span>
                </button>
              </div>
            </article>
          </div>
        </section>

        <section class="gallery-section" aria-label="精选模板与风格示例">
          <div class="gallery-section__head">
            <div>
              <h2 class="gallery-section__title">精选 Demo 与视觉风格</h2>
              <p class="gallery-section__desc">
                悬停预览并一键套用模板进入工作台，支持实时时间轴微调与多轮对话改图。
              </p>
            </div>

            <NuxtLink to="/gallery" class="gallery-section__more">
              <span>进入完整模板广场</span>
              <VIcon name="arrow-right" :size="14" />
            </NuxtLink>
          </div>

          <div class="gallery-toolbar">
            <div class="category-pills" role="tablist" aria-label="模板分类筛选">
              <button
                v-for="cat in TEMPLATE_CATEGORIES"
                :key="cat.id"
                type="button"
                class="category-pill"
                :class="{ 'category-pill--active': activeCategory === cat.id }"
                @click="activeCategory = cat.id"
              >
                {{ cat.label }}
              </button>
            </div>

            <div class="gallery-search">
              <VInput v-model="searchQuery" size="sm" placeholder="搜索模板、风格或标签..." />
            </div>
          </div>

          <div v-if="filteredTemplates.length > 0" class="demo-grid">
            <article
              v-for="tpl in filteredTemplates"
              :key="tpl.id"
              class="demo-card"
              @click="handleOpenTemplate(tpl.id)"
            >
              <div class="demo-card__stage">
                <img
                  :src="toSvgDataUrl(tpl.scenes[0].svgMarkup)"
                  :alt="tpl.title"
                  loading="lazy"
                  class="demo-card__img"
                />
                <button
                  type="button"
                  class="demo-card__favorite-btn"
                  :class="{ 'demo-card__favorite-btn--active': favoritesStore.isFavorite(tpl.id) }"
                  :title="favoritesStore.isFavorite(tpl.id) ? '取消收藏' : '收藏模板'"
                  :aria-label="favoritesStore.isFavorite(tpl.id) ? '取消收藏' : '收藏模板'"
                  @click.stop="handleToggleFavorite(tpl)"
                >
                  <VIcon name="star" :size="13" />
                </button>
                <span class="demo-card__mode">
                  {{ tpl.mode === 'video' ? `${tpl.scenes.length} 幕解说` : '单 SVG' }}
                </span>

                <div class="demo-card__overlay">
                  <span class="demo-card__cta">
                    <VIcon name="play" :size="14" />
                    <span>用此模板创作</span>
                  </span>
                </div>
              </div>

              <div class="demo-card__body">
                <div class="demo-card__title-row">
                  <h3 class="demo-card__title">{{ tpl.title }}</h3>
                  <span class="demo-card__style-tag">{{ getStyleLabel(tpl.stylePreset) }}</span>
                </div>
                <p class="demo-card__desc">{{ tpl.description }}</p>
                <div class="demo-card__actions">
                  <button
                    type="button"
                    class="demo-card__prompt-btn"
                    @click.stop="handleUseTemplatePrompt(tpl)"
                  >
                    <VIcon name="sparkles" :size="12" />
                    <span>填入同款提示词</span>
                  </button>
                  <button
                    type="button"
                    class="demo-card__copy-btn"
                    @click.stop="handleCopyPrompt(tpl)"
                  >
                    <VIcon name="copy" :size="12" />
                    <span>复制</span>
                  </button>
                </div>
              </div>
            </article>
          </div>

          <div v-else class="empty-filter">
            <span>没有找到匹配的模板，试试清空搜索词或切换分类。</span>
            <VButton size="sm" variant="outline" @click="resetGalleryFilter">查看全部模板</VButton>
          </div>
        </section>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { navigateTo } from '#imports';
import { NuxtLink } from '#components';
import {
  VAiComposer,
  VAiPrompts,
  VButton,
  VIcon,
  VInput,
  VSegmented,
  VSelect,
  type SegmentedValue,
  type SelectValue,
  type VAiPromptItem,
  type VSegmentedOption,
  type VSelectOption,
} from 'vork-ui';
import type {
  AspectRatioType,
  IShowcaseTemplate,
  ProjectModeType,
  StylePresetIdType,
  TemplateCategoryType,
} from '@/types/animation';
import { ASPECT_RATIO_LIST } from '@/constants/stage-config';
import { getStylePresetById, STYLE_PRESETS } from '@/constants/style-presets';
import { SHOWCASE_TEMPLATES, TEMPLATE_CATEGORIES } from '@/constants/templates';
import { useToast } from '@/composables/use-toast';
import { useLlmStore } from '@/store/llm-store';
import { useProjectStore } from '@/store/project-store';
import { useTemplateFavoritesStore } from '@/store/template-favorites-store';
import { toSvgDataUrl, validateUploadedSvgFile } from '@/utils/svg-sanitizer';

defineOptions({
  name: 'LandingComposer',
});

interface ICreationTool {
  id: string;
  label: string;
  icon: string;
  badge: string;
  tag?: string;
  titleLead: string;
  titleHighlight: string;
  subtitle: string;
  placeholder: string;
  mode: ProjectModeType;
  stylePreset: StylePresetIdType;
  category: 'all' | TemplateCategoryType;
  prompts: string[];
}

const CREATION_TOOLS: ICreationTool[] = [
  {
    id: 'hub',
    label: '创作中心',
    icon: 'sparkles',
    badge: 'MotionSVG Studio · 矢量动效引擎',
    titleLead: '一句话生成 ',
    titleHighlight: 'SVG 动画与解说视频',
    subtitle: '输入创意描述、粘贴技术文章段落或上传静态 SVG，即刻产出可编辑矢量分镜与高清视频。',
    placeholder:
      '描述你想创作的动画（例如：绘制一个 AI Agent 自主决策循环架构图，带暖橙发光连线与卡片渐入动效）...',
    mode: 'video',
    stylePreset: 'editorial-diagram',
    category: 'all',
    prompts: [
      '用 4 幕动画讲清 RAG 检索增强生成的工作原理',
      'AI Agent 感知 → 规划 → 调用工具 → 反思循环图',
      '极简黑曜石 Keynote 大字快闪：新产品发布会开场',
    ],
  },
  {
    id: 'tech-arch',
    label: '科技与架构',
    icon: 'cpu',
    badge: '科技博主风 · 发光节点与数据流',
    tag: 'HOT',
    titleLead: '科技博主 ',
    titleHighlight: '架构图解动画生成器',
    subtitle: '深色黑曜石画布搭配高对比卡片、脉冲数据连线与层级高亮，让复杂系统一目了然。',
    placeholder:
      '描述系统模块、上下游数据流向与高亮状态（例如：微服务网关到缓存与数据库的请求链路）...',
    mode: 'video',
    stylePreset: 'editorial-diagram',
    category: 'tech',
    prompts: [
      'Redis 缓存穿透、击穿与雪崩防御架构 3 幕动画',
      'LLM 推理 KV Cache 显存复用机制流程图',
      '多 Agent 协作路由与工具沙箱调用架构',
    ],
  },
  {
    id: 'marker-sketch',
    label: '马克笔简图',
    icon: 'pencil',
    badge: '白板手绘 · 暖米纸张与荧光标注',
    tag: 'NEW',
    titleLead: '马克笔简图 ',
    titleHighlight: '白板手绘科普生成器',
    subtitle: '暖米纸底配手绘粗墨线与橙蓝荧光高亮，自带轻松易懂的课堂手绘讲解氛围。',
    placeholder: '输入你想用白板简图讲透的概念（例如：TCP 三次握手、二叉树遍历、复利增长曲线）...',
    mode: 'svg',
    stylePreset: 'marker-sketch',
    category: 'edu',
    prompts: [
      '马克笔手绘：TCP 三次握手与四次挥手时序图',
      '马克笔手绘：Git Merge 与 Rebase 的核心区别',
      '马克笔手绘：为什么注意力机制比 RNN 更擅长长文本',
    ],
  },
  {
    id: 'keynote',
    label: 'Keynote 快闪',
    icon: 'play',
    badge: '极简发布会 · 巨型排版缩放',
    tag: 'NEW',
    titleLead: 'Keynote 级 ',
    titleHighlight: '大字快闪宣传动画',
    subtitle: '高张力中英文大字缩放、暖橙高亮扫过与卖点胶囊定格，几秒做出发布会开场质感。',
    placeholder: '输入你的产品名称、3 个核心卖点数字或宣传口号，自动编排 3 幕快闪视频...',
    mode: 'video',
    stylePreset: 'keynote-kinetic',
    category: 'product',
    prompts: [
      '极简黑曜石大字快闪：AI 效率工具 2.0 发布开场',
      '3 幕快闪展示：零延迟、60fps、全开源三大核心卖点',
      'SaaS 年度数据复盘高燃开场 3 幕动效',
    ],
  },
  {
    id: 'data-viz',
    label: '数据可视化',
    icon: 'bar-chart-3',
    badge: '数据新闻 · 动态柱图与环形仪表',
    titleLead: '数据新闻 ',
    titleHighlight: '动态图表动画生成器',
    subtitle: '柱状图错峰生长、折线趋势描边与环形 KPI 仪表盘，让关键数字与趋势更有说服力。',
    placeholder: '粘贴你的核心数据指标、对比项或时间序列，自动生成动态数据可视化卡片...',
    mode: 'svg',
    stylePreset: 'data-journalism',
    category: 'data',
    prompts: [
      '2026 主流大模型推理吞吐与降本对比仪表盘',
      '月度用户增长柱状图叠加黄色趋势折线',
      '环形 KPI 进度仪表盘：研发效率提升 280%',
    ],
  },
  {
    id: 'science-edu',
    label: '理工科科普',
    icon: 'book-open',
    badge: '坐标网格 · 公式与物理光学',
    titleLead: '理工科科普 ',
    titleHighlight: '数理机制动态图解',
    subtitle: '黑板与精密坐标网格质感，轻松演绎傅里叶波形、三棱镜色散、梯度下降等硬核原理。',
    placeholder:
      '输入数学公式、物理现象或算法演示过程（例如：梯度下降寻找极小值、光的折射色散）...',
    mode: 'svg',
    stylePreset: 'chalkboard-lesson',
    category: 'edu',
    prompts: [
      '傅里叶级数旋转矢量圆叠加合成方波动画',
      '黑板科普：光的折射与三棱镜七彩色散',
      '梯度下降算法在二维等高线上的收敛路径演示',
    ],
  },
  {
    id: 'loader-ui',
    label: '加载与微交互',
    icon: 'zap',
    badge: '轻量 UI 动效 · 60fps 无限循环',
    titleLead: '丝滑微交互 ',
    titleHighlight: 'SVG 加载动画生成器',
    subtitle: '同心轨道脉冲、AI 思考波纹与产品光标点击反馈，一键导出纯 SVG 直接接入前端项目。',
    placeholder: '描述你想生成的 UI 微交互、加载器形态或品牌配色...',
    mode: 'svg',
    stylePreset: 'neon-cyber',
    category: 'loader',
    prompts: [
      'AI 深度思考状态双环逆向旋转脉冲加载器',
      '极简暖橙三点弹性跳动语音输入指示器',
      '文件上传完成勾选路径描边与粒子绽放动效',
    ],
  },
];

const projectStore = useProjectStore();
const llmStore = useLlmStore();
const favoritesStore = useTemplateFavoritesStore();
const { pushToast } = useToast();

onMounted(() => {
  favoritesStore.hydrate();
});

const activeToolId = ref<string>('hub');
const activeCategory = ref<'all' | TemplateCategoryType>('all');
const searchQuery = ref<string>('');
const promptText = ref<string>('');
const targetSceneCount = ref<number>(4);
const fileInputRef = ref<HTMLInputElement | null>(null);
const scrollContainerRef = ref<HTMLElement | null>(null);

const activeTool = computed<ICreationTool>(() => {
  return CREATION_TOOLS.find((item) => item.id === activeToolId.value) ?? CREATION_TOOLS[0];
});

const modeOptions: VSegmentedOption[] = [
  { label: '多场景解说', value: 'video', icon: 'layers' },
  { label: '单 SVG 动效', value: 'svg', icon: 'wand-sparkles' },
];

const styleOptions: VSelectOption[] = STYLE_PRESETS.map((preset) => ({
  label: preset.name,
  value: preset.id,
}));

const RATIO_SHORT_LABELS: Record<AspectRatioType, string> = {
  '16:9': '16:9 横屏',
  '9:16': '9:16 竖屏',
  '1:1': '1:1 方形',
  '4:3': '4:3 课件',
};

const ratioOptions: VSelectOption[] = ASPECT_RATIO_LIST.map((item) => ({
  label: RATIO_SHORT_LABELS[item.id] ?? item.label,
  value: item.id,
}));

const sceneCountOptions: VSelectOption[] = [
  { label: '3 幕', value: 3 },
  { label: '4 幕', value: 4 },
  { label: '5 幕', value: 5 },
];

const activeModelBadge = computed<string>(() => {
  if (!llmStore.hasActiveCredentials) {
    return '演示引擎 · 配置 API';
  }
  return `${llmStore.activeProvider.name} · ${llmStore.activeModelId}`;
});

const composerPlaceholder = computed<string>(() => {
  return activeTool.value.placeholder;
});

const quickPromptItems = computed<VAiPromptItem[]>(() => {
  return activeTool.value.prompts.map((text, idx) => ({
    id: `${activeTool.value.id}-quick-${idx}`,
    label: text,
    prompt: text,
  }));
});

const filteredTemplates = computed(() => {
  const keyword = searchQuery.value.trim().toLowerCase();
  return SHOWCASE_TEMPLATES.filter((tpl) => {
    const matchCategory = activeCategory.value === 'all' || tpl.category === activeCategory.value;
    if (!matchCategory) return false;
    if (!keyword) return true;
    const styleName = getStylePresetById(tpl.stylePreset).name.toLowerCase();
    return (
      tpl.title.toLowerCase().includes(keyword) ||
      tpl.description.toLowerCase().includes(keyword) ||
      styleName.includes(keyword) ||
      tpl.tags.some((tag) => tag.toLowerCase().includes(keyword))
    );
  });
});

const getStyleLabel = (presetId: StylePresetIdType): string => {
  return getStylePresetById(presetId).name;
};

const handleSelectTool = (tool: ICreationTool): void => {
  activeToolId.value = tool.id;
  projectStore.switchMode(tool.mode);
  projectStore.setStylePreset(tool.stylePreset);
  activeCategory.value = tool.category;
};

const handleModeChange = (value: SegmentedValue): void => {
  projectStore.switchMode(value === 'video' ? 'video' : 'svg');
};

const handleStyleChange = (value: SelectValue): void => {
  projectStore.setStylePreset(String(value) as StylePresetIdType);
};

const handleRatioChange = (value: SelectValue): void => {
  projectStore.setAspectRatio(String(value) as AspectRatioType);
};

const triggerFilePicker = (): void => {
  fileInputRef.value?.click();
};

const handleSvgFileSelected = async (event: Event): Promise<void> => {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  const content = await file.text();
  const validated = validateUploadedSvgFile(file, content);
  input.value = '';
  if (!validated.ok) {
    pushToast(validated.error, 'error');
    return;
  }
  projectStore.setUploadedSvg(validated.svg);
  pushToast(`已载入静态 SVG：${file.name}`, 'info');
};

const handleQuickPromptSelect = (item: VAiPromptItem): void => {
  promptText.value = item.prompt ?? item.label;
};

const handleResumeWorkspace = (): void => {
  projectStore.enterWorkspace();
  if (projectStore.activeTemplateId) {
    const query: Record<string, string> = { template: projectStore.activeTemplateId };
    if (projectStore.templateSource === 'favorites') {
      query.from = 'favorites';
    }
    void navigateTo({ path: '/', query });
  }
};

const handleToggleFavorite = (tpl: IShowcaseTemplate): void => {
  const added = favoritesStore.toggleFavorite(tpl.id);
  pushToast(added ? `已收藏「${tpl.title}」` : `已取消收藏「${tpl.title}」`, 'info');
};

const handleOpenTemplate = (templateId: string): void => {
  projectStore.loadTemplate(templateId, { source: 'all' });
  pushToast('已载入模板到工作台', 'success');
  void navigateTo({ path: '/', query: { template: templateId } });
};

const formatCloudUpdatedAt = (iso: string): string => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const handleOpenCloudProject = async (projectId: string): Promise<void> => {
  try {
    await projectStore.openCloudProject(projectId);
    pushToast('已载入云端作品', 'success');
  } catch (err) {
    pushToast(err instanceof Error ? err.message : '载入云端作品失败', 'error');
  }
};

const handleDeleteCloudProject = async (projectId: string, title: string): Promise<void> => {
  try {
    await projectStore.deleteCloudProject(projectId);
    pushToast(`已删除云端作品「${title}」`, 'success');
  } catch (err) {
    pushToast(err instanceof Error ? err.message : '删除云端作品失败', 'error');
  }
};

const handleUseTemplatePrompt = (tpl: IShowcaseTemplate): void => {
  promptText.value = tpl.prompt;
  projectStore.switchMode(tpl.mode);
  projectStore.setStylePreset(tpl.stylePreset);
  projectStore.setAspectRatio(tpl.aspectRatio);
  if (tpl.mode === 'video') {
    targetSceneCount.value = Math.min(5, Math.max(3, tpl.scenes.length));
  }
  scrollContainerRef.value?.scrollTo({ top: 0, behavior: 'smooth' });
  pushToast(`已填入「${tpl.title}」同款提示词`, 'info');
};

const handleCopyPrompt = async (tpl: IShowcaseTemplate): Promise<void> => {
  try {
    await navigator.clipboard.writeText(tpl.prompt);
    pushToast('已复制同款提示词', 'success');
  } catch {
    pushToast('复制失败，请手动选中复制', 'error');
  }
};

const resetGalleryFilter = (): void => {
  activeCategory.value = 'all';
  searchQuery.value = '';
};

const handleSubmitPrompt = async (submittedText?: string): Promise<void> => {
  const prompt = (submittedText ?? promptText.value).trim();
  if (!prompt || projectStore.isGenerating) return;
  promptText.value = '';
  try {
    const summary = await projectStore.generateFromPrompt({
      prompt,
      sceneCount: targetSceneCount.value,
      refineActiveSceneOnly: false,
      startFreshProject: true,
    });
    pushToast(summary, 'success');
  } catch (err) {
    if (!promptText.value.trim()) {
      promptText.value = prompt;
    }
    const message = err instanceof Error ? err.message : '生成失败';
    pushToast(message, 'error');
  }
};
</script>

<style lang="scss" scoped>
@use '@/styles/mixins' as *;

.creation-shell {
  flex: 1;
  width: 100%;
  height: 100%;
  min-height: 0;
  display: flex;
  overflow: hidden;
  background: $color-bg-canvas;
}

.tool-rail {
  width: 13.75rem;
  flex-shrink: 0;
  height: 100%;
  padding: $space-4 $space-3;
  border-right: 1px solid $color-border-subtle;
  background: var(--vk-bg-rail, #0f1219);
  display: flex;
  flex-direction: column;
  gap: $space-2;
  overflow-y: auto;
  @include custom-scrollbar;
}

.tool-rail__section-title {
  padding: $space-1 $space-2;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: $color-text-muted;
}

.tool-rail__list {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.tool-rail__item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.56rem 0.7rem;
  border-radius: $radius-md;
  border: 1px solid transparent;
  background: transparent;
  color: $color-text-secondary;
  font-size: $text-sm;
  font-weight: 500;
  text-align: left;
  transition: all $transition-fast;

  &:hover {
    background: $color-bg-hover;
    color: $color-text-primary;
  }

  &--active {
    background: rgba(249, 115, 22, 0.14);
    border-color: rgba(249, 115, 22, 0.34);
    color: $color-accent-primary;
    font-weight: 600;
  }
}

.tool-rail__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.tool-rail__label {
  flex: 1;
  min-width: 0;
  @include text-truncate;
}

.tool-rail__tag {
  padding: 0.06rem 0.38rem;
  border-radius: $radius-full;
  background: rgba(249, 115, 22, 0.18);
  color: #fb923c;
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.03em;
}

.creation-scroll {
  position: relative;
  flex: 1;
  min-width: 0;
  height: 100%;
  overflow-y: auto;
  overscroll-behavior: contain;
  @include custom-scrollbar;
}

.creation-ambient {
  position: absolute;
  inset: 0 0 auto 0;
  height: 24rem;
  pointer-events: none;
  background: radial-gradient(
    ellipse 62% 55% at 50% 0%,
    rgba(249, 115, 22, 0.14) 0%,
    rgba(249, 115, 22, 0.03) 48%,
    transparent 76%
  );
}

.creation-main {
  position: relative;
  z-index: 1;
  width: min(68rem, 100%);
  margin: 0 auto;
  padding: $space-8 $space-6 3.5rem;
  display: flex;
  flex-direction: column;
  gap: $space-6;
}

.hero-block {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: $space-3;
}

.hero-top-row {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: $space-2;
}

.hero-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.28rem 0.8rem;
  border-radius: $radius-full;
  border: 1px solid rgba(249, 115, 22, 0.28);
  background: rgba(249, 115, 22, 0.1);
  color: $color-accent-primary;
  font-size: $text-xs;
  font-weight: 600;
}

.hero-pill__dot {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: $color-accent-primary;
  box-shadow: 0 0 8px rgba(249, 115, 22, 0.8);
}

.resume-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.28rem 0.78rem;
  border-radius: $radius-full;
  border: 1px solid $color-border-medium;
  background: $color-bg-elevated;
  color: $color-text-secondary;
  font-size: $text-xs;
  transition: all $transition-fast;

  &:hover {
    border-color: $color-accent-primary;
    color: $color-text-primary;
  }
}

.hero-title {
  margin: 0;
  font-size: clamp(1.85rem, 3.2vw, 2.6rem);
  font-weight: 800;
  letter-spacing: -0.025em;
  line-height: 1.2;
  color: $color-text-primary;
}

.hero-title__accent {
  color: $color-accent-primary;
}

.hero-subtitle {
  margin: 0;
  max-width: 42rem;
  font-size: $text-sm;
  line-height: 1.65;
  color: $color-text-secondary;
}

.hero-mode-switch {
  margin-top: $space-1;
}

.composer-shell {
  width: min(56rem, 100%);
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: $space-3;

  :deep(.vk-ai-composer) {
    border-radius: 1.125rem;
    border-color: $color-border-medium;
    background: $color-bg-elevated;
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.28);
  }

  :deep(.vk-ai-composer:focus-within) {
    border-color: $color-accent-primary;
    box-shadow:
      0 20px 50px rgba(0, 0, 0, 0.32),
      0 0 0 3px rgba(249, 115, 22, 0.16);
  }

  :deep(.vk-ai-composer__toolbar) {
    padding: 0.45rem 0.75rem 0.75rem;
    align-items: center;
  }

  :deep(.vk-ai-composer__tools-right .vk-btn) {
    height: 32px;
    padding: 0 1rem;
    border-radius: $radius-full;
    font-weight: 600;
  }
}

.composer-pills {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;

  :deep(.vk-select__trigger) {
    height: 32px;
    padding: 0 0.75rem;
    border-radius: $radius-full;
    border-color: $color-border-medium;
    background: $color-bg-card;
    font-size: 0.78rem;
    font-weight: 500;
    white-space: nowrap;
  }

  :deep(.vk-select__trigger > span) {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  :deep(.vk-select__trigger:hover:not(:disabled)) {
    border-color: $color-border-strong;
  }

  :deep(.vk-btn) {
    height: 32px;
    padding: 0 0.85rem;
    border-radius: $radius-full;
    font-size: 0.78rem;
    font-weight: 500;
    white-space: nowrap;
  }
}

.pill-select {
  width: 9rem;

  &--narrow {
    width: 7.4rem;
  }

  &--compact {
    width: 5.2rem;
  }
}

.hidden-file-input {
  display: none;
}

.model-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.42rem;
  height: 32px;
  padding: 0 0.85rem;
  border-radius: $radius-full;
  border: 1px solid $color-border-medium;
  background: $color-bg-card;
  color: $color-text-secondary;
  font-size: 0.78rem;
  font-weight: 500;
  white-space: nowrap;
  transition: all $transition-fast;

  &:hover {
    border-color: $color-accent-primary;
    color: $color-text-primary;
  }
}

.model-chip__text {
  max-width: 11.5rem;
  @include text-truncate;
}

.model-chip__dot {
  width: 7px;
  height: 7px;
  border-radius: 999px;
  flex-shrink: 0;

  &--ready {
    background: $color-success;
    box-shadow: 0 0 0 3px $color-success-soft;
  }

  &--warn {
    background: $color-accent-primary;
    box-shadow: 0 0 0 3px $color-accent-primary-soft;
  }
}

.quick-prompts-row {
  display: flex;
  justify-content: center;
}

.metrics-strip {
  width: min(46rem, 100%);
  margin: 0 auto;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: $space-3;
}

.metric-item {
  padding: $space-3 $space-4;
  border-radius: $radius-lg;
  border: 1px solid $color-border-subtle;
  background: $color-bg-elevated;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.2rem;
  text-align: center;
}

.metric-item__value {
  font-size: $text-md;
  font-weight: 800;
  color: $color-text-primary;
  letter-spacing: -0.01em;
}

.metric-item__label {
  font-size: $text-xs;
  color: $color-text-muted;
}

.cloud-section {
  margin-top: $space-2;
  display: flex;
  flex-direction: column;
  gap: $space-3;
}

.cloud-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(17rem, 1fr));
  gap: $space-3;
}

.cloud-card {
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  padding: 0.85rem 0.95rem;
  border-radius: $radius-lg;
  border: 1px solid $color-border-subtle;
  background: $color-bg-elevated;
  transition:
    border-color $transition-fast,
    transform $transition-fast;

  &:hover {
    border-color: rgba(249, 115, 22, 0.55);
    transform: translateY(-2px);
  }
}

.cloud-card__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: $space-2;
}

.cloud-card__title {
  margin: 0;
  font-size: $text-sm;
  font-weight: 700;
  color: $color-text-primary;
  @include text-truncate;
}

.cloud-card__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
  font-size: 0.72rem;
  color: $color-text-muted;
}

.cloud-card__actions {
  display: flex;
  align-items: center;
  gap: $space-2;
  margin-top: 0.15rem;
}

.cloud-card__delete-btn:hover {
  border-color: $color-error;
  color: $color-error;
  background: $color-error-soft;
}

.gallery-section {
  margin-top: $space-2;
  display: flex;
  flex-direction: column;
  gap: $space-4;
}

.gallery-section__head {
  @include flex-between;
  align-items: flex-end;
  flex-wrap: wrap;
  gap: $space-3;
}

.gallery-section__title {
  margin: 0;
  font-size: $text-xl;
  font-weight: 800;
  color: $color-text-primary;
}

.gallery-section__desc {
  margin: 0.25rem 0 0;
  font-size: $text-xs;
  color: $color-text-secondary;
}

.gallery-section__more {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: $text-xs;
  font-weight: 600;
  color: $color-accent-primary;

  &:hover {
    text-decoration: underline;
  }
}

.gallery-toolbar {
  @include flex-between;
  flex-wrap: wrap;
  gap: $space-3;
}

.category-pills {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.category-pill {
  height: 30px;
  padding: 0 0.85rem;
  border-radius: $radius-full;
  border: 1px solid $color-border-medium;
  background: $color-bg-elevated;
  color: $color-text-secondary;
  font-size: $text-xs;
  font-weight: 600;
  transition: all $transition-fast;

  &:hover {
    border-color: $color-border-strong;
    color: $color-text-primary;
  }

  &--active {
    border-color: $color-accent-primary;
    background: $color-accent-primary;
    color: #ffffff;
    box-shadow: 0 4px 14px rgba(249, 115, 22, 0.32);

    &:hover {
      border-color: $color-accent-primary-hover;
      background: $color-accent-primary-hover;
      color: #ffffff;
    }
  }
}

.gallery-search {
  width: 15.5rem;
  max-width: 100%;
}

.demo-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(19rem, 1fr));
  gap: $space-4;
}

.demo-card {
  cursor: pointer;
  display: flex;
  flex-direction: column;
  border-radius: $radius-lg;
  border: 1px solid $color-border-subtle;
  background: $color-bg-elevated;
  overflow: hidden;
  transition:
    border-color $transition-fast,
    transform $transition-fast,
    box-shadow $transition-fast;

  &:hover {
    border-color: rgba(249, 115, 22, 0.65);
    transform: translateY(-3px);
    box-shadow:
      0 14px 32px rgba(0, 0, 0, 0.3),
      0 0 0 1px rgba(249, 115, 22, 0.2);

    .demo-card__overlay {
      opacity: 1;
    }

    .demo-card__cta {
      transform: translateY(0) scale(1);
    }
  }
}

.demo-card__stage {
  position: relative;
  aspect-ratio: 16 / 9;
  width: 100%;
  background: #090b10;
  border-bottom: 1px solid $color-border-subtle;
  overflow: hidden;
}

.demo-card__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.demo-card__favorite-btn {
  position: absolute;
  top: 0.55rem;
  left: 0.55rem;
  z-index: 4;
  width: 26px;
  height: 26px;
  border-radius: $radius-full;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: rgba(9, 11, 16, 0.78);
  color: rgba(248, 250, 252, 0.85);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  backdrop-filter: blur(6px);
  transition: all $transition-fast;

  &:hover {
    border-color: rgba(249, 115, 22, 0.75);
    color: #fb923c;
    transform: scale(1.06);
  }

  &--active {
    border-color: rgba(249, 115, 22, 0.85);
    background: rgba(249, 115, 22, 0.92);
    color: #ffffff;

    &:hover {
      background: $color-accent-primary-hover;
      color: #ffffff;
    }
  }
}

.demo-card__mode {
  position: absolute;
  top: 0.55rem;
  right: 0.55rem;
  z-index: 2;
  padding: 0.16rem 0.52rem;
  border-radius: $radius-full;
  background: rgba(9, 11, 16, 0.78);
  border: 1px solid rgba(255, 255, 255, 0.14);
  color: #f8fafc;
  font-size: 0.68rem;
  font-weight: 600;
  backdrop-filter: blur(6px);
}

.demo-card__overlay {
  position: absolute;
  inset: 0;
  z-index: 3;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(9, 11, 16, 0.54);
  backdrop-filter: blur(2px);
  opacity: 0;
  transition: opacity $transition-fast;
}

.demo-card__cta {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.48rem 1.05rem;
  border-radius: $radius-full;
  background: $color-accent-primary;
  color: #ffffff;
  font-size: $text-xs;
  font-weight: 700;
  box-shadow: 0 8px 24px rgba(249, 115, 22, 0.45);
  transform: translateY(6px) scale(0.96);
  transition: transform $transition-fast;
}

.demo-card__body {
  padding: 0.85rem 0.95rem 0.95rem;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.demo-card__title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: $space-2;
}

.demo-card__title {
  margin: 0;
  font-size: $text-sm;
  font-weight: 700;
  color: $color-text-primary;
  @include text-truncate;
}

.demo-card__style-tag {
  flex-shrink: 0;
  padding: 0.1rem 0.45rem;
  border-radius: $radius-sm;
  background: rgba(249, 115, 22, 0.12);
  color: $color-accent-primary;
  font-size: 0.68rem;
  font-weight: 600;
}

.demo-card__desc {
  margin: 0;
  font-size: $text-xs;
  color: $color-text-muted;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.demo-card__actions {
  margin-top: 0.35rem;
  padding-top: 0.55rem;
  border-top: 1px solid $color-border-subtle;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: $space-2;
}

.demo-card__prompt-btn,
.demo-card__copy-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  height: 26px;
  padding: 0 0.62rem;
  border-radius: $radius-full;
  border: 1px solid $color-border-medium;
  background: $color-bg-card;
  color: $color-text-secondary;
  font-size: 0.72rem;
  font-weight: 600;
  transition: all $transition-fast;

  &:hover {
    border-color: $color-accent-primary;
    color: $color-accent-primary;
    background: rgba(249, 115, 22, 0.08);
  }
}

.demo-card__prompt-btn {
  border-color: rgba(249, 115, 22, 0.3);
  color: $color-accent-primary;
}

.empty-filter {
  padding: $space-8 $space-4;
  border-radius: $radius-lg;
  border: 1px dashed $color-border-medium;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: $space-3;
  color: $color-text-secondary;
  font-size: $text-sm;
}

@media (max-width: 960px) {
  .creation-shell {
    flex-direction: column;
  }

  .tool-rail {
    width: 100%;
    height: auto;
    padding: $space-2 $space-4;
    border-right: none;
    border-bottom: 1px solid $color-border-subtle;
  }

  .tool-rail__section-title {
    display: none;
  }

  .tool-rail__list {
    flex-direction: row;
    overflow-x: auto;
    padding-bottom: 2px;
  }

  .tool-rail__item {
    width: auto;
    flex-shrink: 0;
  }

  .metrics-strip {
    grid-template-columns: 1fr;
  }
}
</style>
