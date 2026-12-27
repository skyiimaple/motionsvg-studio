<template>
  <VTopbar>
    <template #left>
      <VIconButton
        class="vk-shell__mobile-trigger"
        size="sm"
        variant="ghost"
        icon="panel-left"
        label="打开创作面板"
        @click="emit('openMobile')"
      />

      <span class="toolbar-label">比例</span>
      <div class="toolbar-select-wrap">
        <VSelect
          :model-value="projectStore.project.aspectRatio"
          :options="aspectOptions"
          size="sm"
          @update:model-value="handleAspectChange"
        />
      </div>

      <span class="toolbar-label">背景</span>
      <div class="toolbar-select-wrap">
        <VSelect
          :model-value="projectStore.project.background"
          :options="backgroundOptions"
          size="sm"
          @update:model-value="handleBackgroundChange"
        />
      </div>

      <template v-if="activeTemplateId">
        <span class="toolbar-divider" aria-hidden="true"></span>
        <div class="template-nav-bar" aria-label="模板切换与收藏">
          <VIconButton
            size="sm"
            variant="ghost"
            icon="chevron-left"
            :label="prevButtonLabel"
            :disabled="!canSwitchTemplate"
            @click="stepTemplate(-1)"
          />

          <span
            class="template-nav-counter"
            :class="{ 'template-nav-counter--favorites': isFavoritesMode }"
            :title="templateCounterTitle"
          >
            <VIcon v-if="isFavoritesMode" name="star" :size="12" />
            <span>{{ templateCounterText }}</span>
          </span>

          <VIconButton
            size="sm"
            variant="ghost"
            icon="chevron-right"
            :label="nextButtonLabel"
            :disabled="!canSwitchTemplate"
            @click="stepTemplate(1)"
          />

          <VButton
            size="sm"
            :variant="isCurrentFavorite ? 'primary' : 'outline'"
            icon="star"
            @click="handleToggleFavorite"
          >
            {{ isCurrentFavorite ? '已收藏' : '收藏' }}
          </VButton>
        </div>
      </template>
    </template>

    <template #right>
      <VButton
        v-if="projectStore.project.mode === 'video'"
        size="sm"
        :variant="subtitlesVisible ? 'primary' : 'outline'"
        icon="scroll-text"
        @click="emit('update:subtitlesVisible', !subtitlesVisible)"
      >
        字幕
      </VButton>

      <VButton
        v-if="projectStore.project.mode === 'video'"
        size="sm"
        :variant="playback.isTtsEnabled.value ? 'primary' : 'outline'"
        icon="volume-2"
        @click="playback.toggleTts()"
      >
        旁白试听
      </VButton>

      <VBadge tone="default">
        第 {{ playback.currentPlaybackSlice.value.sceneIndex + 1 }} /
        {{ projectStore.visibleScenes.length }} 幕
      </VBadge>
    </template>
  </VTopbar>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue';
import { navigateTo } from '#imports';
import {
  VBadge,
  VButton,
  VIcon,
  VIconButton,
  VSelect,
  VTopbar,
  type SelectValue,
  type VSelectOption,
} from 'vork-ui';
import type { AspectRatioType, StageBackgroundType } from '@/types/animation';
import { ASPECT_RATIO_LIST, STAGE_BACKGROUND_LIST } from '@/constants/stage-config';
import { SHOWCASE_TEMPLATES } from '@/constants/templates';
import type { IUsePlaybackReturn } from '@/composables/use-playback';
import { useToast } from '@/composables/use-toast';
import { useProjectStore } from '@/store/project-store';
import { useTemplateFavoritesStore } from '@/store/template-favorites-store';

defineOptions({
  name: 'StageToolbar',
});

interface IStageToolbarProps {
  playback: IUsePlaybackReturn;
  subtitlesVisible: boolean;
}

const props = defineProps<IStageToolbarProps>();

const emit = defineEmits<{
  'update:subtitlesVisible': [value: boolean];
  openMobile: [];
}>();

const projectStore = useProjectStore();
const favoritesStore = useTemplateFavoritesStore();
const { pushToast } = useToast();

const aspectOptions: VSelectOption[] = ASPECT_RATIO_LIST.map((item) => ({
  label: item.label,
  value: item.id,
}));

const backgroundOptions: VSelectOption[] = STAGE_BACKGROUND_LIST.map((item) => ({
  label: item.label,
  value: item.id,
}));

const activeTemplateId = computed<string | null>(() => projectStore.activeTemplateId);
const isFavoritesMode = computed<boolean>(() => projectStore.templateSource === 'favorites');

const navTemplates = computed(() => {
  return isFavoritesMode.value ? favoritesStore.favoriteTemplates : SHOWCASE_TEMPLATES;
});

const currentTemplateIndex = computed<number>(() => {
  if (!activeTemplateId.value) return -1;
  return navTemplates.value.findIndex((tpl) => tpl.id === activeTemplateId.value);
});

const canSwitchTemplate = computed<boolean>(() => {
  if (navTemplates.value.length > 1) return true;
  return navTemplates.value.length === 1 && currentTemplateIndex.value === -1;
});

const isCurrentFavorite = computed<boolean>(() => {
  return activeTemplateId.value ? favoritesStore.isFavorite(activeTemplateId.value) : false;
});

const templateCounterText = computed<string>(() => {
  const total = navTemplates.value.length;
  const prefix = isFavoritesMode.value ? '收藏' : '模板';
  if (total === 0) {
    return `${prefix} 0 / 0`;
  }
  if (currentTemplateIndex.value === -1) {
    return `${prefix} — / ${total}`;
  }
  return `${prefix} ${currentTemplateIndex.value + 1} / ${total}`;
});

const templateCounterTitle = computed<string>(() => {
  return isFavoritesMode.value
    ? '当前在「我的收藏」列表中切换（支持 Alt + ↑ / ↓）'
    : '当前在全部模板列表中切换（支持 Alt + ↑ / ↓）';
});

const prevButtonLabel = computed<string>(() => {
  return isFavoritesMode.value ? '上一个收藏模板 (Alt+↑)' : '上一个模板 (Alt+↑)';
});

const nextButtonLabel = computed<string>(() => {
  return isFavoritesMode.value ? '下一个收藏模板 (Alt+↓)' : '下一个模板 (Alt+↓)';
});

const stepTemplate = (delta: -1 | 1): void => {
  const list = navTemplates.value;
  if (list.length === 0) return;

  let nextIdx: number;
  if (currentTemplateIndex.value === -1) {
    nextIdx = delta > 0 ? 0 : list.length - 1;
  } else {
    nextIdx = (currentTemplateIndex.value + delta + list.length) % list.length;
  }

  const target = list[nextIdx];
  if (!target || target.id === activeTemplateId.value) return;

  const query: Record<string, string> = { template: target.id };
  if (isFavoritesMode.value) {
    query.from = 'favorites';
  }
  props.playback.seekTo(0);
  void navigateTo({ path: '/', query });
};

const handleToggleFavorite = (): void => {
  if (!activeTemplateId.value) return;
  const added = favoritesStore.toggleFavorite(activeTemplateId.value);
  pushToast(added ? '已收藏当前模板' : '已取消收藏', added ? 'success' : 'info');
};

const handleKeydown = (event: KeyboardEvent): void => {
  if (!activeTemplateId.value || !canSwitchTemplate.value) return;
  if (!event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const target = event.target as HTMLElement | null;
  if (
    target &&
    (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
  ) {
    return;
  }
  if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
    event.preventDefault();
    stepTemplate(-1);
  } else if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
    event.preventDefault();
    stepTemplate(1);
  }
};

onMounted(() => {
  favoritesStore.hydrate();
  window.addEventListener('keydown', handleKeydown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown);
});

const handleAspectChange = (val: SelectValue): void => {
  projectStore.setAspectRatio(val as AspectRatioType);
};

const handleBackgroundChange = (val: SelectValue): void => {
  projectStore.setBackground(val as StageBackgroundType);
};
</script>

<style lang="scss" scoped>
.toolbar-label {
  font-size: $text-xs;
  color: $color-text-secondary;
  white-space: nowrap;
}

.toolbar-select-wrap {
  width: 8.6rem;
}

.toolbar-divider {
  width: 1px;
  height: 1rem;
  background: $color-border-subtle;
  margin: 0 0.2rem;
  flex-shrink: 0;
}

.template-nav-bar {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
}

.template-nav-counter {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.2rem 0.6rem;
  border-radius: $radius-full;
  background: $color-bg-card;
  border: 1px solid $color-border-subtle;
  font-size: $text-xs;
  font-weight: 600;
  color: $color-text-secondary;
  white-space: nowrap;

  &--favorites {
    border-color: rgba(249, 115, 22, 0.35);
    background: rgba(249, 115, 22, 0.1);
    color: $color-accent-primary;
  }
}
</style>
