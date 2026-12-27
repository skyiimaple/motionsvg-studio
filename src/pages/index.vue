<template>
  <LandingComposer v-if="projectStore.workspaceView === 'landing'" />

  <VAppShell
    v-else
    v-model:mobile-open="mobileSidebarOpen"
    class="studio-workbench-shell"
    :class="{ 'studio-workbench-shell--resizing': isResizing }"
    :style="shellStyle"
    collapse-mode="hidden"
    storage-key="motionsvg:sidebar-collapsed"
    :sidebar-width="sidebarWidth"
    :topbar-height="48"
  >
    <template #sidebar="{ collapsed }">
      <div class="sidebar-resizable-wrap">
        <PromptSidebar :collapsed="collapsed" />
        <div
          v-if="!collapsed"
          class="sidebar-resize-handle"
          role="separator"
          aria-orientation="vertical"
          aria-label="拖拽调节左侧创作栏宽度"
          @pointerdown="startResize"
        ></div>
      </div>
    </template>

    <template #topbar="{ openMobile }">
      <StageToolbar
        v-model:subtitles-visible="isSubtitlesVisible"
        :playback="playback"
        @open-mobile="openMobile"
      />
    </template>

    <div class="studio-workspace">
      <StageCanvas :playback="playback" :subtitles-visible="isSubtitlesVisible" />
      <SceneTimeline v-if="projectStore.project.mode === 'video'" :playback="playback" />
    </div>
  </VAppShell>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { useRoute } from '#imports';
import { VAppShell } from 'vork-ui';
import LandingComposer from '@/components/LandingComposer.vue';
import PromptSidebar from '@/components/PromptSidebar.vue';
import SceneTimeline from '@/components/SceneTimeline.vue';
import StageCanvas from '@/components/StageCanvas.vue';
import StageToolbar from '@/components/StageToolbar.vue';
import { usePlayback } from '@/composables/use-playback';
import { useProjectStore, type TemplateSourceType } from '@/store/project-store';
import { useTemplateFavoritesStore } from '@/store/template-favorites-store';

defineOptions({
  name: 'StudioPage',
});

const SIDEBAR_WIDTH_STORAGE_KEY = 'motionsvg_sidebar_width_v1';
const MIN_SIDEBAR_WIDTH = 360;
const MAX_SIDEBAR_WIDTH = 640;
const DEFAULT_SIDEBAR_WIDTH = 460;

const clampSidebarWidth = (width: number): number => {
  return Math.max(MIN_SIDEBAR_WIDTH, Math.min(MAX_SIDEBAR_WIDTH, Math.round(width)));
};

const loadInitialSidebarWidth = (): number => {
  if (!import.meta.client) {
    return DEFAULT_SIDEBAR_WIDTH;
  }
  const raw = window.localStorage.getItem(SIDEBAR_WIDTH_STORAGE_KEY);
  const parsed = raw ? Number(raw) : Number.NaN;
  return Number.isFinite(parsed) ? clampSidebarWidth(parsed) : DEFAULT_SIDEBAR_WIDTH;
};

const route = useRoute();
const projectStore = useProjectStore();
const favoritesStore = useTemplateFavoritesStore();
const playback = usePlayback();

const syncTemplateFromRoute = (rawTemplate: unknown, rawFrom: unknown): void => {
  const templateId = typeof rawTemplate === 'string' ? rawTemplate.trim() : '';
  const source: TemplateSourceType = rawFrom === 'favorites' ? 'favorites' : 'all';
  if (!templateId) {
    return;
  }
  if (projectStore.activeTemplateId !== templateId || projectStore.workspaceView !== 'workspace') {
    const loaded = projectStore.loadTemplate(templateId, { source });
    if (loaded) {
      playback.seekTo(0);
    }
    return;
  }
  if (projectStore.templateSource !== source) {
    projectStore.setTemplateSource(source);
  }
};

watch(
  () => [route.query.template, route.query.from] as const,
  ([nextTemplate, nextFrom], prev) => {
    const prevTemplate = typeof prev?.[0] === 'string' ? prev[0].trim() : '';
    const currTemplate = typeof nextTemplate === 'string' ? nextTemplate.trim() : '';
    if (currTemplate) {
      syncTemplateFromRoute(currTemplate, nextFrom);
    } else if (prevTemplate && projectStore.activeTemplateId === prevTemplate) {
      projectStore.enterLanding();
    }
  },
  { immediate: true },
);

onMounted(() => {
  favoritesStore.hydrate();
});

const mobileSidebarOpen = ref<boolean>(false);
const isSubtitlesVisible = ref<boolean>(true);
const sidebarWidth = ref<number>(loadInitialSidebarWidth());
const isResizing = ref<boolean>(false);

const shellStyle = computed<Record<string, string>>(() => ({
  '--studio-sidebar-width': `${sidebarWidth.value}px`,
}));

let resizeStartX = 0;
let resizeStartWidth = DEFAULT_SIDEBAR_WIDTH;

const handlePointerMove = (event: PointerEvent): void => {
  const delta = event.clientX - resizeStartX;
  sidebarWidth.value = clampSidebarWidth(resizeStartWidth + delta);
};

const stopResize = (): void => {
  if (!isResizing.value) return;
  isResizing.value = false;
  window.removeEventListener('pointermove', handlePointerMove);
  window.removeEventListener('pointerup', stopResize);
  if (import.meta.client) {
    window.localStorage.setItem(SIDEBAR_WIDTH_STORAGE_KEY, String(sidebarWidth.value));
  }
};

const startResize = (event: PointerEvent): void => {
  if (event.button !== 0) return;
  isResizing.value = true;
  resizeStartX = event.clientX;
  resizeStartWidth = sidebarWidth.value;
  window.addEventListener('pointermove', handlePointerMove);
  window.addEventListener('pointerup', stopResize);
};

onUnmounted(() => {
  window.removeEventListener('pointermove', handlePointerMove);
  window.removeEventListener('pointerup', stopResize);
});
</script>

<style lang="scss" scoped>
.studio-workbench-shell {
  flex: 1;
  width: 100%;
  height: 100%;
  min-height: 0;

  &--resizing {
    user-select: none;
    cursor: col-resize;
  }

  :deep(.vk-shell__aside > .sidebar-resizable-wrap),
  :deep(.vk-shell__aside > .vk-sidebar) {
    width: var(--studio-sidebar-width, 460px);
    min-width: var(--studio-sidebar-width, 460px);
  }

  :deep(.vk-shell__mobile-drawer) {
    width: min(26rem, 92vw);
  }

  :deep(.vk-shell__content) {
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
}

.sidebar-resizable-wrap {
  position: relative;
  display: flex;
  height: 100%;
  min-height: 0;
}

.sidebar-resize-handle {
  position: absolute;
  top: 0;
  right: -3px;
  bottom: 0;
  width: 6px;
  cursor: col-resize;
  z-index: 20;
  transition: background-color $transition-fast;

  &:hover {
    background: $color-accent-primary-soft;
  }
}

.studio-workspace {
  flex: 1;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
</style>
