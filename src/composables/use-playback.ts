import { computed, onUnmounted, ref, watch, type ComputedRef, type Ref } from 'vue';
import type { ISceneItem } from '@/types/animation';
import { useProjectStore } from '@/store/project-store';

export interface ISceneTimingRange {
  index: number;
  scene: ISceneItem;
  startMs: number;
  endMs: number;
}

export interface IPlaybackSlice {
  sceneIndex: number;
  scene: ISceneItem;
  localTimeMs: number;
}

export interface IUsePlaybackReturn {
  isPlaying: Ref<boolean>;
  currentTimeMs: Ref<number>;
  playbackRate: Ref<number>;
  isLooping: Ref<boolean>;
  isTtsEnabled: Ref<boolean>;
  seekNonce: Ref<number>;
  sceneRanges: ComputedRef<ISceneTimingRange[]>;
  totalDurationMs: ComputedRef<number>;
  currentPlaybackSlice: ComputedRef<IPlaybackSlice>;
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  seekTo: (ms: number) => void;
  jumpToScene: (index: number) => void;
  restart: () => void;
  setPlaybackRate: (rate: number) => void;
  toggleLoop: () => void;
  toggleTts: () => void;
}

export const usePlayback = (): IUsePlaybackReturn => {
  const projectStore = useProjectStore();

  const isPlaying = ref<boolean>(false);
  const currentTimeMs = ref<number>(0);
  const playbackRate = ref<number>(1);
  const isLooping = ref<boolean>(true);
  const isTtsEnabled = ref<boolean>(false);
  const seekNonce = ref<number>(0);

  let rafId = 0;
  let lastFrameTs = 0;
  let lastSpokenSceneId = '';

  const sceneRanges = computed<ISceneTimingRange[]>(() => {
    let cursor = 0;
    return projectStore.visibleScenes.map((scene, index) => {
      const startMs = cursor;
      const endMs = cursor + scene.durationMs;
      cursor = endMs;
      return { index, scene, startMs, endMs };
    });
  });

  const totalDurationMs = computed<number>(() => {
    const last = sceneRanges.value[sceneRanges.value.length - 1];
    return last ? last.endMs : 0;
  });

  const currentPlaybackSlice = computed<{
    sceneIndex: number;
    scene: ISceneItem;
    localTimeMs: number;
  }>(() => {
    const ranges = sceneRanges.value;
    if (ranges.length === 0) {
      return {
        sceneIndex: 0,
        scene: projectStore.activeScene,
        localTimeMs: 0,
      };
    }

    const clamped = Math.max(0, Math.min(currentTimeMs.value, totalDurationMs.value));
    const found =
      ranges.find((item) => clamped >= item.startMs && clamped < item.endMs) ??
      ranges[ranges.length - 1];

    return {
      sceneIndex: found.index,
      scene: found.scene,
      localTimeMs: Math.max(0, clamped - found.startMs),
    };
  });

  const stopSpeech = (): void => {
    if (import.meta.client && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    lastSpokenSceneId = '';
  };

  const speakSubtitleIfEnabled = (scene: ISceneItem): void => {
    if (!import.meta.client || !isTtsEnabled.value || !isPlaying.value) {
      return;
    }
    if (!scene.subtitle.trim() || lastSpokenSceneId === scene.id) {
      return;
    }
    if (!('speechSynthesis' in window)) {
      return;
    }
    lastSpokenSceneId = scene.id;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(scene.subtitle);
    utterance.lang = 'zh-CN';
    utterance.rate = Math.min(1.8, Math.max(0.7, playbackRate.value));
    window.speechSynthesis.speak(utterance);
  };

  const cancelTicker = (): void => {
    if (rafId && import.meta.client) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
  };

  const stepTick = (timestamp: number): void => {
    if (!isPlaying.value) {
      return;
    }
    if (lastFrameTs === 0) {
      lastFrameTs = timestamp;
    }
    const deltaMs = (timestamp - lastFrameTs) * playbackRate.value;
    lastFrameTs = timestamp;

    const total = totalDurationMs.value;
    if (total <= 0) {
      isPlaying.value = false;
      return;
    }

    let nextTime = currentTimeMs.value + deltaMs;
    if (nextTime >= total) {
      if (isLooping.value) {
        nextTime = 0;
        lastSpokenSceneId = '';
        seekNonce.value += 1;
      } else {
        currentTimeMs.value = total;
        isPlaying.value = false;
        stopSpeech();
        return;
      }
    }

    currentTimeMs.value = nextTime;
    const slice = currentPlaybackSlice.value;
    if (projectStore.activeSceneIndex !== slice.sceneIndex) {
      projectStore.selectScene(slice.sceneIndex);
    }
    speakSubtitleIfEnabled(slice.scene);

    rafId = window.requestAnimationFrame(stepTick);
  };

  const play = (): void => {
    if (!import.meta.client) return;
    if (currentTimeMs.value >= totalDurationMs.value) {
      currentTimeMs.value = 0;
      seekNonce.value += 1;
    }
    isPlaying.value = true;
    lastFrameTs = 0;
    speakSubtitleIfEnabled(currentPlaybackSlice.value.scene);
    cancelTicker();
    rafId = window.requestAnimationFrame(stepTick);
  };

  const pause = (): void => {
    isPlaying.value = false;
    cancelTicker();
    stopSpeech();
  };

  const togglePlay = (): void => {
    if (isPlaying.value) {
      pause();
    } else {
      play();
    }
  };

  const seekTo = (ms: number): void => {
    const clamped = Math.max(0, Math.min(ms, totalDurationMs.value));
    currentTimeMs.value = clamped;
    seekNonce.value += 1;
    const slice = currentPlaybackSlice.value;
    if (projectStore.activeSceneIndex !== slice.sceneIndex) {
      projectStore.selectScene(slice.sceneIndex);
    }
  };

  const jumpToScene = (index: number): void => {
    const target = sceneRanges.value[index];
    if (!target) return;
    currentTimeMs.value = target.startMs;
    seekNonce.value += 1;
    projectStore.selectScene(index);
    if (isPlaying.value) {
      speakSubtitleIfEnabled(target.scene);
    }
  };

  const restart = (): void => {
    lastSpokenSceneId = '';
    currentTimeMs.value = 0;
    seekNonce.value += 1;
    projectStore.selectScene(0);
    play();
  };

  watch([() => projectStore.project.id, () => projectStore.project.mode], () => {
    pause();
    currentTimeMs.value = 0;
    lastSpokenSceneId = '';
    seekNonce.value += 1;
  });

  watch(totalDurationMs, (total) => {
    if (total <= 0) {
      pause();
      currentTimeMs.value = 0;
      return;
    }
    if (currentTimeMs.value > total) {
      currentTimeMs.value = total;
      seekNonce.value += 1;
    }
  });

  const setPlaybackRate = (rate: number): void => {
    playbackRate.value = rate;
  };

  const toggleLoop = (): void => {
    isLooping.value = !isLooping.value;
  };

  const toggleTts = (): void => {
    isTtsEnabled.value = !isTtsEnabled.value;
    if (!isTtsEnabled.value) {
      stopSpeech();
    } else if (isPlaying.value) {
      speakSubtitleIfEnabled(currentPlaybackSlice.value.scene);
    }
  };

  onUnmounted(() => {
    cancelTicker();
    stopSpeech();
  });

  return {
    isPlaying,
    currentTimeMs,
    playbackRate,
    isLooping,
    isTtsEnabled,
    seekNonce,
    sceneRanges,
    totalDurationMs,
    currentPlaybackSlice,
    play,
    pause,
    togglePlay,
    seekTo,
    jumpToScene,
    restart,
    setPlaybackRate,
    toggleLoop,
    toggleTts,
  };
};
