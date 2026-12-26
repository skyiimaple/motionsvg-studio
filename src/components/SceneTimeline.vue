<template>
  <section class="scene-timeline" aria-label="多场景分镜时间轴">
    <div class="timeline-header">
      <div class="timeline-header__left">
        <span class="timeline-title">分镜时间轴 ({{ projectStore.project.scenes.length }} 幕)</span>
        <VButton size="sm" variant="outline" icon="plus" @click="projectStore.addScene()">
          新增分镜
        </VButton>
      </div>

      <div class="scene-inspector">
        <label class="inspector-field">
          <span>标题</span>
          <div class="inspector-input-sm">
            <VInput
              size="sm"
              :model-value="projectStore.activeScene.title"
              @update:model-value="handleTitleUpdate"
            />
          </div>
        </label>

        <label class="inspector-field">
          <span>时长(秒)</span>
          <div class="inspector-input-xs">
            <VInput
              type="number"
              size="sm"
              :model-value="durationDraft"
              @update:model-value="handleDurationInput"
              @blur="commitDurationDraft"
              @keydown.enter="commitDurationDraft"
            />
          </div>
        </label>

        <label class="inspector-field">
          <span>转场</span>
          <div class="inspector-select-sm">
            <VSelect
              size="sm"
              :model-value="projectStore.activeScene.transition"
              :options="transitionOptions"
              @update:model-value="handleTransitionChange"
            />
          </div>
        </label>

        <label class="inspector-field inspector-field--wide">
          <span>旁白字幕</span>
          <div class="inspector-input-wide">
            <VInput
              size="sm"
              :model-value="projectStore.activeScene.subtitle"
              placeholder="输入这一幕的底部解说字幕..."
              @update:model-value="handleSubtitleUpdate"
            />
          </div>
        </label>
      </div>
    </div>

    <div class="filmstrip">
      <article
        v-for="(scene, idx) in projectStore.project.scenes"
        :key="scene.id"
        class="scene-card"
        :class="{ 'scene-card--active': idx === projectStore.activeSceneIndex }"
        @click="handleSelectScene(idx)"
      >
        <div class="scene-card__thumb">
          <img
            :src="toSvgDataUrl(scene.svgMarkup)"
            :alt="scene.title"
            loading="lazy"
            class="scene-thumb-img"
          />
          <span class="scene-badge">#{{ idx + 1 }}</span>
          <span class="scene-duration">{{ (scene.durationMs / 1000).toFixed(1) }}s</span>
        </div>

        <div class="scene-card__meta">
          <span class="scene-card__title">{{ scene.title }}</span>
          <div class="scene-card__actions" @click.stop>
            <VIconButton
              size="sm"
              variant="ghost"
              icon="chevron-left"
              label="左移"
              :disabled="idx === 0"
              @click="projectStore.moveScene(idx, -1)"
            />
            <VIconButton
              size="sm"
              variant="ghost"
              icon="chevron-right"
              label="右移"
              :disabled="idx === projectStore.project.scenes.length - 1"
              @click="projectStore.moveScene(idx, 1)"
            />
            <VIconButton
              size="sm"
              variant="ghost"
              icon="copy"
              label="复制分镜"
              @click="projectStore.duplicateScene(idx)"
            />
            <VIconButton
              size="sm"
              variant="ghost"
              icon="trash-2"
              label="删除分镜"
              :disabled="projectStore.project.scenes.length <= 1"
              @click="projectStore.deleteScene(idx)"
            />
          </div>
        </div>
      </article>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import {
  VButton,
  VIconButton,
  VInput,
  VSelect,
  type SelectValue,
  type VSelectOption,
} from 'vork-ui';
import type { SceneTransitionType } from '@/types/animation';
import { SCENE_TRANSITION_LIST } from '@/constants/stage-config';
import type { IUsePlaybackReturn } from '@/composables/use-playback';
import { useProjectStore } from '@/store/project-store';
import { toSvgDataUrl } from '@/utils/svg-sanitizer';

defineOptions({
  name: 'SceneTimeline',
});

interface ISceneTimelineProps {
  playback: IUsePlaybackReturn;
}

const props = defineProps<ISceneTimelineProps>();
const projectStore = useProjectStore();

const durationDraft = ref<string>(String(projectStore.activeScene.durationMs / 1000));

watch(
  () => projectStore.activeScene.durationMs,
  (ms) => {
    durationDraft.value = String(ms / 1000);
  },
);

const transitionOptions: VSelectOption[] = SCENE_TRANSITION_LIST.map((tr) => ({
  label: tr.label,
  value: tr.id,
}));

const handleSelectScene = (index: number): void => {
  props.playback.jumpToScene(index);
};

const handleTitleUpdate = (val: string): void => {
  projectStore.updateScene(projectStore.activeSceneIndex, { title: val });
};

const handleSubtitleUpdate = (val: string): void => {
  projectStore.updateScene(projectStore.activeSceneIndex, { subtitle: val });
};

const handleDurationInput = (val: string): void => {
  durationDraft.value = val;
  if (!val.trim()) return;
  const seconds = Number(val);
  if (!Number.isFinite(seconds) || seconds < 1.5 || seconds > 15) return;
  projectStore.updateScene(projectStore.activeSceneIndex, {
    durationMs: Math.round(seconds * 1000),
  });
};

const commitDurationDraft = (): void => {
  const trimmed = durationDraft.value.trim();
  if (!trimmed) {
    durationDraft.value = String(projectStore.activeScene.durationMs / 1000);
    return;
  }
  const seconds = Number(trimmed);
  if (!Number.isFinite(seconds)) {
    durationDraft.value = String(projectStore.activeScene.durationMs / 1000);
    return;
  }
  const clampedMs = Math.max(1500, Math.min(15000, Math.round(seconds * 1000)));
  durationDraft.value = String(clampedMs / 1000);
  projectStore.updateScene(projectStore.activeSceneIndex, { durationMs: clampedMs });
};

const handleTransitionChange = (val: SelectValue): void => {
  projectStore.updateScene(projectStore.activeSceneIndex, {
    transition: val as SceneTransitionType,
  });
};
</script>

<style lang="scss" scoped>
@use '@/styles/mixins' as *;

.scene-timeline {
  flex-shrink: 0;
  max-height: 13.5rem;
  overflow: hidden;
  background: $color-bg-elevated;
  border-top: 1px solid $color-border-subtle;
  padding: $space-2 $space-4 $space-3;
  display: flex;
  flex-direction: column;
  gap: $space-2;
}

.timeline-header {
  flex-shrink: 0;
  @include flex-between;
  gap: $space-3;
  flex-wrap: wrap;
}

.timeline-header__left {
  display: flex;
  align-items: center;
  gap: $space-3;
}

.timeline-title {
  font-size: $text-xs;
  font-weight: 700;
  color: $color-text-secondary;
}

.scene-inspector {
  display: flex;
  align-items: center;
  gap: $space-2;
  flex: 1;
  justify-content: flex-end;
  flex-wrap: wrap;
}

.inspector-field {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: $text-xs;
  color: $color-text-secondary;
  white-space: nowrap;

  &--wide {
    min-width: 16rem;
    flex: 1;
    max-width: 24rem;
  }
}

.inspector-input-sm {
  width: 9rem;
}

.inspector-input-xs {
  width: 4.5rem;
}

.inspector-select-sm {
  width: 6.8rem;
}

.inspector-input-wide {
  flex: 1;
  min-width: 10rem;
}

.filmstrip {
  display: flex;
  gap: $space-3;
  overflow-x: auto;
  overflow-y: hidden;
  overscroll-behavior-x: contain;
  padding-bottom: 0.2rem;
  @include custom-scrollbar;
}

.scene-card {
  width: 12rem;
  flex-shrink: 0;
  border-radius: $radius-md;
  border: 1px solid $color-border-subtle;
  background: $color-bg-card;
  overflow: hidden;
  cursor: pointer;
  transition: border-color $transition-fast;

  &--active {
    border-color: $color-accent-primary;
    box-shadow: $shadow-glow;
  }
}

.scene-card__thumb {
  position: relative;
  height: 5.4rem;
  background: $color-bg-canvas;
  overflow: hidden;
}

.scene-thumb-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.scene-badge,
.scene-duration {
  position: absolute;
  top: 0.35rem;
  padding: 0.1rem 0.4rem;
  border-radius: $radius-sm;
  background: $color-bg-subtitle;
  font-size: $text-xs;
  font-family: $font-mono;
}

.scene-badge {
  left: 0.35rem;
  color: $color-brand-badge-text;
}

.scene-duration {
  right: 0.35rem;
  color: $color-text-inverse;
}

.scene-card__meta {
  @include flex-between;
  padding: 0.3rem 0.45rem;
  gap: 0.25rem;
}

.scene-card__title {
  font-size: $text-xs;
  font-weight: 500;
  @include text-truncate;
}

.scene-card__actions {
  display: flex;
  gap: 0.05rem;
}
</style>
