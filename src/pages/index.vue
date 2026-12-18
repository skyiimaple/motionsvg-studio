<template>
  <VAppShell
    v-model:mobile-open="mobileSidebarOpen"
    class="studio-workbench-shell"
    collapse-mode="hidden"
    storage-key="motionsvg:sidebar-collapsed"
    :sidebar-width="400"
    :topbar-height="48"
  >
    <template #sidebar="{ collapsed }">
      <PromptSidebar :collapsed="collapsed" />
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
import { ref } from 'vue';
import { VAppShell } from 'vork-ui';
import PromptSidebar from '@/components/PromptSidebar.vue';
import SceneTimeline from '@/components/SceneTimeline.vue';
import StageCanvas from '@/components/StageCanvas.vue';
import StageToolbar from '@/components/StageToolbar.vue';
import { usePlayback } from '@/composables/use-playback';
import { useProjectStore } from '@/store/project-store';

defineOptions({
  name: 'StudioPage',
});

const projectStore = useProjectStore();
const playback = usePlayback();

const mobileSidebarOpen = ref<boolean>(false);
const isSubtitlesVisible = ref<boolean>(true);
</script>

<style lang="scss" scoped>
.studio-workbench-shell {
  flex: 1;
  width: 100%;
  height: 100%;
  min-height: 0;

  :deep(.vk-shell__aside > .vk-sidebar) {
    width: $sidebar-width;
    min-width: $sidebar-width;
  }

  :deep(.vk-shell__mobile-drawer) {
    width: min(24rem, 90vw);
  }

  :deep(.vk-shell__content) {
    display: flex;
    flex-direction: column;
    overflow: hidden;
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
