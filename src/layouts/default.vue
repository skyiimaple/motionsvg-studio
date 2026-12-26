<template>
  <div class="studio-shell">
    <header class="vk-shell__topbar studio-global-header">
      <StudioHeader />
    </header>
    <main class="studio-main">
      <slot></slot>
    </main>
    <ApiSettingsModal />
    <ExportModal />
    <VToastHost position="bottom-right" />
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { VToastHost } from 'vork-ui';
import ApiSettingsModal from '@/components/ApiSettingsModal.vue';
import ExportModal from '@/components/ExportModal.vue';
import StudioHeader from '@/components/StudioHeader.vue';
import { useLlmStore } from '@/store/llm-store';
import { useProjectStore } from '@/store/project-store';

defineOptions({
  name: 'StudioLayout',
});

const llmStore = useLlmStore();
const projectStore = useProjectStore();

onMounted(() => {
  void llmStore.loadServerStatus();
  void projectStore.initCloudStorage();
});
</script>

<style lang="scss" scoped>
.studio-shell {
  display: flex;
  flex-direction: column;
  height: 100vh;
  height: 100dvh;
  overflow: hidden;
  background: $color-bg-canvas;
  color: $color-text-primary;
}

.studio-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
}
</style>
