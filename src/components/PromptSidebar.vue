<template>
  <VSidebar :collapsed="collapsed" class="prompt-sidebar">
    <template #brand>
      <VTabs v-model="activeTab" :items="sidebarTabs" variant="pill" />
    </template>

    <div v-if="activeTab === 'ai'" class="sidebar-panel">
      <section class="preset-section">
        <div class="section-head">
          <span class="section-title">视觉风格预设</span>
          <span class="section-meta">{{ activePresetName }}</span>
        </div>
        <div class="preset-grid">
          <VTag
            v-for="preset in STYLE_PRESETS"
            :key="preset.id"
            clickable
            :selected="projectStore.project.stylePreset === preset.id"
            @click="projectStore.setStylePreset(preset.id)"
          >
            {{ preset.name }}
          </VTag>
        </div>
      </section>

      <section v-if="projectStore.project.mode === 'svg'" class="upload-section">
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
          block
          @click="triggerFilePicker"
        >
          上传静态 SVG 让 AI 加动效
        </VButton>
        <div v-else class="uploaded-badge">
          <span>已附加静态 SVG 素材</span>
          <VButton size="sm" variant="ghost" @click="projectStore.setUploadedSvg(null)">
            清除
          </VButton>
        </div>
      </section>

      <section v-else class="video-gen-options">
        <div class="scene-count-field">
          <span class="field-caption">目标分镜数</span>
          <VSelect v-model="targetSceneCount" size="sm" :options="sceneCountOptions" />
        </div>
        <VCheckbox
          v-model="refineActiveSceneOnly"
          :label="`仅微调当前第 ${projectStore.activeSceneIndex + 1} 幕`"
        />
      </section>

      <section ref="chatHistoryRef" class="chat-history" aria-label="创作对话记录">
        <VAiBubble
          v-for="msg in projectStore.project.chatHistory"
          :key="msg.id"
          :role="msg.role"
          :content="msg.content"
          max-width="94%"
        >
          <template v-if="msg.role === 'assistant' && msg.snapshotScenes" #footer>
            <VButton
              size="sm"
              variant="ghost"
              icon="rotate-ccw"
              @click="handleRollback(msg.snapshotScenes)"
            >
              恢复此版本
            </VButton>
          </template>
        </VAiBubble>

        <VAiThinking
          v-if="projectStore.isGenerating"
          status="thinking"
          title="AI 正在构思并生成矢量动画..."
        />
      </section>
    </div>

    <div v-else class="sidebar-panel sidebar-panel--code">
      <div class="code-toolbar">
        <span class="section-title">当前幕 SVG 源码</span>
        <div class="code-actions">
          <VButton size="sm" variant="outline" icon="copy" @click="handleCopySvgCode">
            复制
          </VButton>
          <VButton size="sm" variant="primary" @click="applyCodeChanges"> 应用修改 </VButton>
        </div>
      </div>

      <div class="code-editor-wrap">
        <VTextarea
          v-model="codeDraft"
          mono
          :rows="12"
          @update:model-value="scheduleDebouncedApply"
        />
      </div>

      <section class="layers-panel">
        <div class="section-head">
          <span class="section-title">矢量图层 ({{ svgLayers.length }})</span>
          <span class="section-meta">点击切换显隐</span>
        </div>
        <div class="layers-list">
          <button
            v-for="layer in svgLayers"
            :key="`${layer.index}-${layer.label}`"
            type="button"
            class="layer-item"
            :class="{ 'layer-item--hidden': layer.isHidden }"
            @click="handleToggleLayer(layer.index)"
          >
            <VIcon :name="layer.isHidden ? 'eye-off' : 'eye'" :size="14" />
            <span class="layer-item__label">{{ layer.label }}</span>
            <span class="layer-item__tag">&lt;{{ layer.tag }}&gt;</span>
          </button>
        </div>
      </section>
    </div>

    <template v-if="activeTab === 'ai'" #footer>
      <div class="prompt-composer">
        <div class="quick-prompts-wrap">
          <VAiPrompts :items="quickPromptItems" layout="wrap" @select="handleQuickPromptSelect" />
        </div>

        <VAiComposer
          v-model="promptText"
          :placeholder="composerPlaceholder"
          :streaming="projectStore.isGenerating"
          :rows="2"
          send-label="生成动效"
          @submit="handleSubmitPrompt"
        >
          <template #toolbar-left>
            <span class="shortcut-hint">Enter 发送 · Shift+Enter 换行</span>
          </template>
        </VAiComposer>
      </div>
    </template>
  </VSidebar>
</template>

<script setup lang="ts">
import { computed, nextTick, onUnmounted, ref, watch } from 'vue';
import {
  VAiBubble,
  VAiComposer,
  VAiPrompts,
  VAiThinking,
  VButton,
  VCheckbox,
  VIcon,
  VSelect,
  VSidebar,
  VTabs,
  VTag,
  VTextarea,
  type VAiPromptItem,
  type VSelectOption,
  type VTabItem,
} from 'vork-ui';
import type { ISceneItem, ISvgLayerInfo } from '@/types/animation';
import { STYLE_PRESETS, getStylePresetById } from '@/constants/style-presets';
import { useToast } from '@/composables/use-toast';
import { useProjectStore } from '@/store/project-store';
import { copyToClipboard } from '@/utils/export-engine';
import { extractSvgLayers, toggleSvgLayerVisibility } from '@/utils/svg-sanitizer';

defineOptions({
  name: 'PromptSidebar',
});

interface IPromptSidebarProps {
  collapsed?: boolean;
}

withDefaults(defineProps<IPromptSidebarProps>(), {
  collapsed: false,
});

const projectStore = useProjectStore();
const { pushToast } = useToast();

const activeTab = ref<'ai' | 'code'>('ai');
const promptText = ref<string>('');
const targetSceneCount = ref<number>(4);
const refineActiveSceneOnly = ref<boolean>(false);
const fileInputRef = ref<HTMLInputElement | null>(null);
const chatHistoryRef = ref<HTMLElement | null>(null);
const codeDraft = ref<string>(projectStore.activeScene.svgMarkup);
let debounceTimer = 0;

const sidebarTabs: VTabItem[] = [
  { label: 'AI 创作', value: 'ai', icon: 'wand-sparkles' },
  { label: '代码 / 图层', value: 'code', icon: 'code-xml' },
];

const sceneCountOptions: VSelectOption[] = [
  { label: '3 幕', value: 3 },
  { label: '4 幕', value: 4 },
  { label: '5 幕', value: 5 },
];

const activePresetName = computed<string>(() => {
  return getStylePresetById(projectStore.project.stylePreset).name;
});

const quickPromptItems = computed<VAiPromptItem[]>(() => {
  const prompts =
    projectStore.project.mode === 'svg'
      ? [
          '科技感极光 Logo 描边入场动画',
          '实时增长柱状图与折线趋势动画',
          '脉冲发光 AI 思考状态加载环',
        ]
      : [
          '解释量子纠缠与量子比特的 4 幕科普视频',
          'SaaS 产品自动化工作流发布演示',
          'HTTP 到 HTTPS 握手加密过程解说',
        ];
  return prompts.map((text, idx) => ({
    id: `quick-${idx}`,
    label: text,
    prompt: text,
  }));
});

const composerPlaceholder = computed<string>(() => {
  if (projectStore.project.mode === 'svg') {
    return '描述你想生成的 SVG 动画，或上传静态 SVG 后说明希望如何动起来...';
  }
  return refineActiveSceneOnly.value
    ? `描述如何修改当前第 ${projectStore.activeSceneIndex + 1} 幕的画面与动画...`
    : '输入解说主题，AI 将自动生成多幕分镜脚本、矢量动画与同步字幕...';
});

const svgLayers = computed<ISvgLayerInfo[]>(() => {
  return extractSvgLayers(projectStore.activeScene.svgMarkup);
});

watch(
  () => projectStore.activeScene.svgMarkup,
  (nextSvg) => {
    codeDraft.value = nextSvg;
  },
);

const scrollChatToBottom = async (): Promise<void> => {
  await nextTick();
  if (chatHistoryRef.value) {
    chatHistoryRef.value.scrollTop = chatHistoryRef.value.scrollHeight;
  }
};

watch([() => projectStore.project.chatHistory.length, () => projectStore.isGenerating], () => {
  void scrollChatToBottom();
});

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

const handleSubmitPrompt = async (submittedText?: string): Promise<void> => {
  const prompt = (submittedText ?? promptText.value).trim();
  if (!prompt || projectStore.isGenerating) return;
  promptText.value = '';
  try {
    const summary = await projectStore.generateFromPrompt({
      prompt,
      sceneCount: targetSceneCount.value,
      refineActiveSceneOnly: refineActiveSceneOnly.value,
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

const handleRollback = (scenes: ISceneItem[]): void => {
  projectStore.restoreSnapshot(scenes);
  pushToast('已恢复到该版本分镜', 'info');
};

const applyCodeChanges = (): void => {
  projectStore.updateSceneMarkup(projectStore.activeSceneIndex, codeDraft.value);
  pushToast('SVG 代码已应用到当前幕', 'success');
};

const scheduleDebouncedApply = (): void => {
  window.clearTimeout(debounceTimer);
  debounceTimer = window.setTimeout(() => {
    projectStore.updateSceneMarkup(projectStore.activeSceneIndex, codeDraft.value);
  }, 550);
};

const handleCopySvgCode = async (): Promise<void> => {
  await copyToClipboard(codeDraft.value);
  pushToast('已复制当前幕 SVG 代码', 'success');
};

const handleToggleLayer = (layerIndex: number): void => {
  const nextSvg = toggleSvgLayerVisibility(projectStore.activeScene.svgMarkup, layerIndex);
  projectStore.updateSceneMarkup(projectStore.activeSceneIndex, nextSvg);
};

onUnmounted(() => {
  window.clearTimeout(debounceTimer);
});
</script>

<style lang="scss" scoped>
@use '@/styles/mixins' as *;

.prompt-sidebar {
  width: 100%;
  height: 100%;
  min-height: 0;
  user-select: text;
  -webkit-user-select: text;

  :deep(.vk-sidebar__body) {
    padding: 0;
    overflow: hidden;
    gap: 0;
  }
}

.sidebar-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
  padding: $space-3;
  gap: $space-3;
}

.preset-section,
.upload-section {
  flex-shrink: 0;
}

.section-head {
  @include flex-between;
  margin-bottom: $space-2;
}

.section-title {
  font-size: $text-xs;
  font-weight: 600;
  color: $color-text-secondary;
}

.section-meta {
  font-size: $text-xs;
  color: $color-accent-primary-hover;
}

.preset-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  max-height: 5.2rem;
  overflow-y: auto;
  overscroll-behavior: contain;
  @include custom-scrollbar;
}

.hidden-file-input {
  display: none;
}

.uploaded-badge {
  @include flex-between;
  padding: $space-1 $space-3;
  border-radius: $radius-md;
  background: $color-success-soft;
  border: 1px solid $color-success;
  color: $color-success;
  font-size: $text-xs;
}

.video-gen-options {
  flex-shrink: 0;
  @include flex-between;
  gap: $space-2;
  padding: $space-2 $space-3;
  border-radius: $radius-md;
  background: $color-bg-card;
  border: 1px solid $color-border-subtle;
}

.scene-count-field {
  display: inline-flex;
  align-items: center;
  gap: $space-2;
}

.field-caption {
  font-size: $text-xs;
  color: $color-text-secondary;
  white-space: nowrap;
}

.chat-history {
  flex: 1 1 0;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  display: flex;
  flex-direction: column;
  gap: $space-3;
  padding-right: 0.2rem;
  @include custom-scrollbar;
}

.prompt-composer {
  display: flex;
  flex-direction: column;
  gap: $space-2;
}

.quick-prompts-wrap {
  max-height: 4.5rem;
  overflow-y: auto;
  overscroll-behavior: contain;
  @include custom-scrollbar;
}

.shortcut-hint {
  font-size: $text-xs;
  color: $color-text-muted;
}

.code-toolbar {
  flex-shrink: 0;
  @include flex-between;
}

.code-actions {
  display: flex;
  gap: $space-2;
}

.code-editor-wrap {
  flex: 1 1 0;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  @include custom-scrollbar;
}

.layers-panel {
  flex-shrink: 0;
  max-height: 36%;
  min-height: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.layers-list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  @include custom-scrollbar;
}

.layer-item {
  @include flex-between;
  gap: $space-2;
  padding: 0.35rem 0.6rem;
  border-radius: $radius-sm;
  border: 1px solid $color-border-subtle;
  background: $color-bg-card;
  font-size: $text-xs;
  color: $color-text-primary;

  &--hidden {
    opacity: 0.45;
  }
}

.layer-item__label {
  flex: 1;
  text-align: left;
  @include text-truncate;
}

.layer-item__tag {
  font-family: $font-mono;
  color: $color-text-muted;
}
</style>
