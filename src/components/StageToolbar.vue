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
import {
  VBadge,
  VButton,
  VIconButton,
  VSelect,
  VTopbar,
  type SelectValue,
  type VSelectOption,
} from 'vork-ui';
import type { AspectRatioType, StageBackgroundType } from '@/types/animation';
import { ASPECT_RATIO_LIST, STAGE_BACKGROUND_LIST } from '@/constants/stage-config';
import type { IUsePlaybackReturn } from '@/composables/use-playback';
import { useProjectStore } from '@/store/project-store';

defineOptions({
  name: 'StageToolbar',
});

interface IStageToolbarProps {
  playback: IUsePlaybackReturn;
  subtitlesVisible: boolean;
}

defineProps<IStageToolbarProps>();

const emit = defineEmits<{
  'update:subtitlesVisible': [value: boolean];
  openMobile: [];
}>();

const projectStore = useProjectStore();

const aspectOptions: VSelectOption[] = ASPECT_RATIO_LIST.map((item) => ({
  label: item.label,
  value: item.id,
}));

const backgroundOptions: VSelectOption[] = STAGE_BACKGROUND_LIST.map((item) => ({
  label: item.label,
  value: item.id,
}));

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
</style>
