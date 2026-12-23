<template>
  <div class="landing-scroll">
    <section class="landing-page" aria-label="开始新的动效创作">
      <div class="landing-hero">
        <div class="landing-top-bar">
          <VBadge tone="accent">AI 矢量动效 &amp; 解说视频</VBadge>
          <button type="button" class="resume-pill" @click="projectStore.enterWorkspace()">
            <span>继续当前作品：{{ projectStore.project.title }}</span>
            <VIcon name="arrow-right" :size="14" />
          </button>
        </div>

        <h1 class="landing-title">用自然语言，直接生成可编辑矢量动画</h1>
        <p class="landing-subtitle">
          输入创意描述、粘贴技术文章段落或上传静态 SVG，一键产出实时可调的矢量动效与多幕解说视频。
        </p>
      </div>

      <div class="landing-composer-card">
        <div class="composer-controls">
          <VSegmented
            :model-value="projectStore.project.mode"
            :options="modeOptions"
            size="sm"
            @update:model-value="handleModeChange"
          />

          <div class="composer-controls__right">
            <div class="control-select">
              <VSelect
                :model-value="projectStore.project.stylePreset"
                :options="styleOptions"
                size="sm"
                @update:model-value="handleStyleChange"
              />
            </div>

            <div class="control-select control-select--narrow">
              <VSelect
                :model-value="projectStore.project.aspectRatio"
                :options="ratioOptions"
                size="sm"
                @update:model-value="handleRatioChange"
              />
            </div>

            <div
              v-if="projectStore.project.mode === 'video'"
              class="control-select control-select--narrow"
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
                上传静态 SVG
              </VButton>
              <VButton v-else size="sm" variant="ghost" @click="projectStore.setUploadedSvg(null)">
                已附加 SVG（清除）
              </VButton>
            </template>
          </div>
        </div>

        <VAiComposer
          v-model="promptText"
          :placeholder="composerPlaceholder"
          :streaming="projectStore.isGenerating"
          :rows="5"
          send-label="开始生成"
          @submit="handleSubmitPrompt"
        >
          <template #toolbar-left>
            <button type="button" class="model-chip" @click="llmStore.openSettingsModal()">
              <VIcon name="cpu" :size="14" />
              <span>{{ activeModelBadge }}</span>
              <VBadge dot :tone="llmStore.hasActiveCredentials ? 'success' : 'warning'" />
            </button>
            <span class="shortcut-hint">Enter 发送 · Shift+Enter 换行</span>
          </template>
        </VAiComposer>

        <div class="landing-prompts">
          <VAiPrompts :items="quickPromptItems" layout="wrap" @select="handleQuickPromptSelect" />
        </div>
      </div>

      <section class="landing-templates" aria-label="精选模板快速开始">
        <div class="templates-header">
          <h2 class="templates-title">或从精选模板直接进入工作台</h2>
          <NuxtLink to="/gallery" class="templates-more">
            <span>查看全部 {{ SHOWCASE_TEMPLATES.length }} 套模板</span>
            <VIcon name="arrow-right" :size="14" />
          </NuxtLink>
        </div>

        <div class="templates-grid">
          <button
            v-for="tpl in featuredTemplates"
            :key="tpl.id"
            type="button"
            class="template-mini-card"
            @click="handleOpenTemplate(tpl.id)"
          >
            <div class="template-mini-card__thumb">
              <img
                :src="toSvgDataUrl(tpl.scenes[0].svgMarkup)"
                :alt="tpl.title"
                loading="lazy"
                class="template-mini-card__img"
              />
              <span class="template-mini-card__badge">
                {{ tpl.mode === 'video' ? `${tpl.scenes.length} 幕` : 'SVG' }}
              </span>
            </div>
            <div class="template-mini-card__body">
              <span class="template-mini-card__name">{{ tpl.title }}</span>
              <span class="template-mini-card__desc">{{ tpl.description }}</span>
            </div>
          </button>
        </div>
      </section>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { NuxtLink } from '#components';
import {
  VAiComposer,
  VAiPrompts,
  VBadge,
  VButton,
  VIcon,
  VSegmented,
  VSelect,
  type SegmentedValue,
  type SelectValue,
  type VAiPromptItem,
  type VSegmentedOption,
  type VSelectOption,
} from 'vork-ui';
import type { AspectRatioType, StylePresetIdType } from '@/types/animation';
import { ASPECT_RATIO_LIST } from '@/constants/stage-config';
import { STYLE_PRESETS } from '@/constants/style-presets';
import { SHOWCASE_TEMPLATES } from '@/constants/templates';
import { useToast } from '@/composables/use-toast';
import { useLlmStore } from '@/store/llm-store';
import { useProjectStore } from '@/store/project-store';
import { toSvgDataUrl } from '@/utils/svg-sanitizer';

defineOptions({
  name: 'LandingComposer',
});

const projectStore = useProjectStore();
const llmStore = useLlmStore();
const { pushToast } = useToast();

const promptText = ref<string>('');
const targetSceneCount = ref<number>(4);
const fileInputRef = ref<HTMLInputElement | null>(null);

const modeOptions: VSegmentedOption[] = [
  { label: '单 SVG 动效', value: 'svg', icon: 'wand-sparkles' },
  { label: '多场景解说视频', value: 'video', icon: 'layers' },
];

const styleOptions: VSelectOption[] = STYLE_PRESETS.map((preset) => ({
  label: preset.name,
  value: preset.id,
}));

const ratioOptions: VSelectOption[] = ASPECT_RATIO_LIST.map((item) => ({
  label: `${item.label} (${item.id})`,
  value: item.id,
}));

const sceneCountOptions: VSelectOption[] = [
  { label: '3 幕', value: 3 },
  { label: '4 幕', value: 4 },
  { label: '5 幕', value: 5 },
];

const featuredTemplates = computed(() => SHOWCASE_TEMPLATES.slice(0, 4));

const activeModelBadge = computed<string>(() => {
  if (!llmStore.hasActiveCredentials) {
    return '演示引擎（点击配置模型）';
  }
  return `${llmStore.activeProvider.name} · ${llmStore.activeModelId}`;
});

const composerPlaceholder = computed<string>(() => {
  if (projectStore.project.mode === 'svg') {
    return '描述你想生成的 SVG 动画（例如：绘制一个 RAG 检索增强生成流程图，带数据流光与卡片渐入动效），或直接粘贴一段技术文章要点...';
  }
  return '输入你想制作的多幕科普/解说主题，或粘贴一段笔记大纲，AI 将自动拆分 3–5 幕矢量分镜与同步字幕...';
});

const quickPromptItems = computed<VAiPromptItem[]>(() => {
  const prompts =
    projectStore.project.mode === 'svg'
      ? [
          'AI Agent 感知 → 规划 → 调用工具 → 反思的循环流程图',
          '科技感极光 Logo 描边入场与脉冲发光动效',
          '实时增长柱状图与折线趋势动画卡片',
        ]
      : [
          '用 4 幕动画讲清 RAG 检索增强生成的工作原理',
          'HTTP 到 HTTPS 握手加密过程科普解说视频',
          'SaaS 自动化工作流产品发布 4 幕演示',
        ];
  return prompts.map((text, idx) => ({
    id: `landing-quick-${idx}`,
    label: text,
    prompt: text,
  }));
});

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
  projectStore.setUploadedSvg(content);
  pushToast(`已载入静态 SVG：${file.name}`, 'info');
  input.value = '';
};

const handleQuickPromptSelect = (item: VAiPromptItem): void => {
  promptText.value = item.prompt ?? item.label;
};

const handleOpenTemplate = (templateId: string): void => {
  projectStore.loadTemplate(templateId);
  pushToast('已载入模板到工作台', 'success');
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

.landing-scroll {
  flex: 1;
  width: 100%;
  height: 100%;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  @include custom-scrollbar;
}

.landing-page {
  width: min(56rem, 100%);
  min-height: 100%;
  margin: 0 auto;
  padding: $space-8 $space-6 $space-8;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: $space-6;
}

.landing-hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: $space-3;
}

.landing-top-bar {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: $space-3;
}

.resume-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.28rem 0.75rem;
  border-radius: $radius-full;
  border: 1px solid $color-border-medium;
  background: $color-bg-card;
  color: $color-text-secondary;
  font-size: $text-xs;
  transition: all $transition-fast;

  &:hover {
    border-color: $color-accent-primary;
    color: $color-text-primary;
  }
}

.landing-title {
  margin: 0;
  font-size: clamp(1.65rem, 2.8vw, 2.25rem);
  font-weight: 800;
  letter-spacing: -0.02em;
  color: $color-text-primary;
}

.landing-subtitle {
  margin: 0;
  max-width: 40rem;
  font-size: $text-sm;
  line-height: 1.6;
  color: $color-text-secondary;
}

.landing-composer-card {
  width: 100%;
  padding: $space-4;
  border-radius: $radius-xl;
  border: 1px solid $color-border-medium;
  background: $color-bg-elevated;
  box-shadow: $shadow-lg;
  display: flex;
  flex-direction: column;
  gap: $space-3;
}

.composer-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: $space-2;
}

.composer-controls__right {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: $space-2;
}

.control-select {
  width: 10.5rem;

  &--narrow {
    width: 7.8rem;
  }
}

.hidden-file-input {
  display: none;
}

.model-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.22rem 0.6rem;
  border-radius: $radius-md;
  border: 1px solid $color-border-subtle;
  background: $color-bg-card;
  color: $color-text-secondary;
  font-size: $text-xs;
  transition: all $transition-fast;

  &:hover {
    border-color: $color-accent-primary;
    color: $color-text-primary;
  }
}

.shortcut-hint {
  font-size: $text-xs;
  color: $color-text-muted;
}

.landing-prompts {
  padding-top: $space-1;
}

.landing-templates {
  display: flex;
  flex-direction: column;
  gap: $space-3;
}

.templates-header {
  @include flex-between;
  gap: $space-3;
}

.templates-title {
  margin: 0;
  font-size: $text-sm;
  font-weight: 700;
  color: $color-text-secondary;
}

.templates-more {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  font-size: $text-xs;
  color: $color-accent-primary-hover;

  &:hover {
    text-decoration: underline;
  }
}

.templates-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(12.2rem, 1fr));
  gap: $space-3;
}

.template-mini-card {
  display: flex;
  flex-direction: column;
  text-align: left;
  border-radius: $radius-lg;
  border: 1px solid $color-border-subtle;
  background: $color-bg-card;
  overflow: hidden;
  transition: all $transition-fast;

  &:hover {
    border-color: $color-accent-primary;
    transform: translateY(-2px);
    box-shadow: $shadow-md;
  }
}

.template-mini-card__thumb {
  position: relative;
  aspect-ratio: 16 / 9;
  width: 100%;
  background: $color-bg-canvas;
  border-bottom: 1px solid $color-border-subtle;
  overflow: hidden;
}

.template-mini-card__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.template-mini-card__badge {
  position: absolute;
  top: 0.4rem;
  right: 0.4rem;
  padding: 0.1rem 0.45rem;
  border-radius: $radius-sm;
  background: $color-bg-subtitle;
  color: $color-text-inverse;
  font-size: 0.68rem;
  font-weight: 600;
}

.template-mini-card__body {
  padding: $space-3;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.template-mini-card__name {
  font-size: $text-xs;
  font-weight: 700;
  color: $color-text-primary;
  @include text-truncate;
}

.template-mini-card__desc {
  font-size: 0.72rem;
  color: $color-text-muted;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
