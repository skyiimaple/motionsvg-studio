<template>
  <section class="stage-canvas" aria-label="动画预览舞台">
    <div class="stage-viewport">
      <div class="stage-frame" :class="[ratioClass, backgroundClass, transitionClass]">
        <iframe
          ref="iframeRef"
          class="stage-iframe"
          title="SVG 动画预览沙箱"
          sandbox="allow-scripts"
          :srcdoc="stageSrcdoc"
          @load="handleIframeLoad"
        ></iframe>

        <div
          v-if="
            projectStore.project.mode === 'video' && subtitlesVisible && displayedScene.subtitle
          "
          class="stage-subtitle-pill"
        >
          {{ displayedScene.subtitle }}
        </div>
      </div>
    </div>

    <div class="transport-bar">
      <div class="transport-buttons">
        <VButton
          size="sm"
          variant="primary"
          :icon="playback.isPlaying.value ? 'pause' : 'play'"
          @click="playback.togglePlay()"
        >
          {{ playback.isPlaying.value ? '暂停' : '播放' }}
        </VButton>

        <VIconButton
          size="sm"
          variant="outline"
          icon="rotate-ccw"
          label="从头播放"
          @click="playback.restart()"
        />
      </div>

      <div class="scrubber-wrap">
        <input
          type="range"
          class="timeline-scrubber"
          :min="0"
          :max="Math.max(100, playback.totalDurationMs.value)"
          :value="playback.currentTimeMs.value"
          aria-label="动画进度条"
          @input="handleScrubInput"
        />
      </div>

      <div class="transport-meta">
        <span class="timecode">
          {{ formatTime(playback.currentTimeMs.value) }} /
          {{ formatTime(playback.totalDurationMs.value) }}
        </span>

        <div class="speed-select-wrap">
          <VSelect
            :model-value="playback.playbackRate.value"
            :options="speedOptions"
            size="sm"
            @update:model-value="handleRateChange"
          />
        </div>

        <VIconButton
          size="sm"
          :variant="playback.isLooping.value ? 'primary' : 'outline'"
          icon="refresh-cw"
          label="循环播放"
          @click="playback.toggleLoop()"
        />
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { VButton, VIconButton, VSelect, type SelectValue, type VSelectOption } from 'vork-ui';
import { PLAYBACK_SPEED_OPTIONS, TRANSITION_WINDOW_MS } from '@/constants/stage-config';
import type { IUsePlaybackReturn } from '@/composables/use-playback';
import { useProjectStore } from '@/store/project-store';
import { buildStageSrcdoc } from '@/utils/stage-runtime';

defineOptions({
  name: 'StageCanvas',
});

interface IStageCanvasProps {
  playback: IUsePlaybackReturn;
  subtitlesVisible?: boolean;
}

const props = withDefaults(defineProps<IStageCanvasProps>(), {
  subtitlesVisible: true,
});
const projectStore = useProjectStore();

const iframeRef = ref<HTMLIFrameElement | null>(null);

const speedOptions: VSelectOption[] = PLAYBACK_SPEED_OPTIONS.map((rate) => ({
  label: `${rate}x`,
  value: rate,
}));

const displayedScene = computed(() => {
  return props.playback.isPlaying.value
    ? props.playback.currentPlaybackSlice.value.scene
    : projectStore.activeScene;
});

const stageSrcdoc = computed<string>(() => {
  return buildStageSrcdoc(displayedScene.value.svgMarkup, projectStore.project.background);
});

const ratioClass = computed<string>(() => {
  return `stage-frame--${projectStore.project.aspectRatio.replace(':', '-')}`;
});

const backgroundClass = computed<string>(() => {
  return `stage-frame--bg-${projectStore.project.background}`;
});

const transitionClass = computed<string>(() => {
  const slice = props.playback.currentPlaybackSlice.value;
  if (
    projectStore.project.mode === 'video' &&
    props.playback.isPlaying.value &&
    slice.localTimeMs < TRANSITION_WINDOW_MS &&
    slice.scene.transition !== 'cut'
  ) {
    return `stage-frame--enter-${slice.scene.transition}`;
  }
  return '';
});

const postToStage = (payload: Record<string, unknown>): void => {
  iframeRef.value?.contentWindow?.postMessage(payload, '*');
};

const handleIframeLoad = (): void => {
  const localMs = props.playback.currentPlaybackSlice.value.localTimeMs;
  postToStage({ type: 'SET_RATE', rate: props.playback.playbackRate.value });
  postToStage({ type: 'SEEK', timeMs: localMs });
  postToStage({
    type: props.playback.isPlaying.value ? 'PLAY' : 'PAUSE',
    rate: props.playback.playbackRate.value,
  });
};

watch(
  () => props.playback.isPlaying.value,
  (playing) => {
    postToStage({
      type: playing ? 'PLAY' : 'PAUSE',
      rate: props.playback.playbackRate.value,
    });
  },
);

watch(
  () => props.playback.playbackRate.value,
  (rate) => {
    postToStage({ type: 'SET_RATE', rate });
  },
);

watch(
  () => props.playback.seekNonce.value,
  () => {
    postToStage({
      type: 'SEEK',
      timeMs: props.playback.currentPlaybackSlice.value.localTimeMs,
    });
    if (props.playback.isPlaying.value) {
      postToStage({
        type: 'PLAY',
        rate: props.playback.playbackRate.value,
      });
    }
  },
);

const handleScrubInput = (event: Event): void => {
  const target = event.target as HTMLInputElement;
  const ms = Number(target.value);
  props.playback.seekTo(ms);
};

const handleRateChange = (val: SelectValue): void => {
  props.playback.setPlaybackRate(Number(val));
};

const formatTime = (ms: number): string => {
  const totalSec = Math.max(0, ms / 1000);
  return `${totalSec.toFixed(1)}s`;
};
</script>

<style lang="scss" scoped>
@use '@/styles/mixins' as *;

.stage-canvas {
  flex: 1;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  background: $color-bg-canvas;
}

.stage-viewport {
  flex: 1 1 0;
  min-height: 0;
  padding: $space-4;
  @include flex-center;
  overflow: hidden;
  container-type: size;
}

.stage-frame {
  position: relative;
  max-width: 100%;
  max-height: 100%;
  border-radius: $radius-xl;
  border: 1px solid $color-border-medium;
  box-shadow: $shadow-lg;
  overflow: hidden;

  &--16-9 {
    aspect-ratio: 16 / 9;
    width: min(100cqw, calc(100cqh * 16 / 9), 58rem);
  }

  &--9-16 {
    aspect-ratio: 9 / 16;
    height: min(100cqh, calc(100cqw * 16 / 9), 42rem);
  }

  &--1-1 {
    aspect-ratio: 1 / 1;
    width: min(100cqw, 100cqh, 38rem);
  }

  &--4-3 {
    aspect-ratio: 4 / 3;
    width: min(100cqw, calc(100cqh * 4 / 3), 50rem);
  }

  &--bg-light-paper {
    background: $color-bg-stage-paper;
  }

  &--bg-midnight {
    background: $color-bg-stage-midnight;
  }

  &--enter-fade {
    animation: stageFadeIn 320ms ease-out;
  }

  &--enter-slide-left {
    animation: stageSlideIn 320ms ease-out;
  }

  &--enter-zoom {
    animation: stageZoomIn 320ms ease-out;
  }
}

.stage-iframe {
  width: 100%;
  height: 100%;
  border: none;
  display: block;
}

.stage-subtitle-pill {
  position: absolute;
  left: 50%;
  bottom: 1.1rem;
  transform: translateX(-50%);
  max-width: 84%;
  padding: 0.45rem 1rem;
  border-radius: $radius-full;
  background: $color-bg-subtitle;
  border: 1px solid $color-border-medium;
  color: $color-text-inverse;
  font-size: $text-sm;
  text-align: center;
  pointer-events: none;
  box-shadow: $shadow-md;
}

.transport-bar {
  flex-shrink: 0;
  @include flex-between;
  gap: $space-4;
  padding: $space-2 $space-4;
  background: $color-bg-elevated;
  border-top: 1px solid $color-border-subtle;
}

.transport-buttons,
.transport-meta {
  display: flex;
  align-items: center;
  gap: $space-2;
}

.scrubber-wrap {
  flex: 1;
  display: flex;
  align-items: center;
}

.timeline-scrubber {
  width: 100%;
  accent-color: $color-accent-primary;
  cursor: pointer;
}

.timecode {
  font-family: $font-mono;
  font-size: $text-xs;
  color: $color-text-secondary;
  min-width: 5.5rem;
  text-align: right;
}

.speed-select-wrap {
  width: 5rem;
}

@keyframes stageFadeIn {
  from {
    opacity: 0.2;
  }
  to {
    opacity: 1;
  }
}

@keyframes stageSlideIn {
  from {
    opacity: 0.4;
    transform: translateX(3%);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes stageZoomIn {
  from {
    opacity: 0.4;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}
</style>
