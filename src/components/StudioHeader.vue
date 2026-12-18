<template>
  <VTopbar>
    <template #left>
      <NuxtLink to="/" class="brand-link">
        <BrandLogoMark />
        <span class="brand-name">MotionSVG</span>
        <VBadge tone="accent">Studio</VBadge>
      </NuxtLink>

      <div class="project-title-wrap">
        <VInput v-model="titleDraft" size="sm" placeholder="输入项目名称" @blur="handleTitleBlur" />
      </div>
    </template>

    <template #center>
      <VSegmented
        :model-value="projectStore.project.mode"
        :options="modeOptions"
        size="sm"
        @update:model-value="handleModeChange"
      />
    </template>

    <template #right>
      <nav class="studio-header__right" aria-label="主导航">
        <NuxtLink to="/" class="nav-link" :class="{ 'nav-link--active': route.path === '/' }">
          工作台
        </NuxtLink>
        <NuxtLink
          to="/gallery"
          class="nav-link"
          :class="{ 'nav-link--active': route.path === '/gallery' }"
        >
          <VIcon name="layout-grid" :size="15" />
          <span>模板广场</span>
        </NuxtLink>

        <VThemeToggle size="sm" />

        <VButton size="sm" variant="outline" icon="key-round" @click="llmStore.openSettingsModal()">
          <span>{{ llmStore.hasActiveCredentials ? 'AI 已就绪' : '演示模式 / API' }}</span>
          <VBadge
            dot
            :tone="llmStore.hasActiveCredentials ? 'success' : 'warning'"
            :pulse="llmStore.hasActiveCredentials"
          />
        </VButton>

        <VButton
          size="sm"
          variant="primary"
          icon="download"
          @click="projectStore.openExportModal()"
        >
          导出作品
        </VButton>
      </nav>
    </template>
  </VTopbar>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { useRoute, navigateTo } from '#imports';
import { NuxtLink } from '#components';
import {
  VBadge,
  VButton,
  VIcon,
  VInput,
  VSegmented,
  VThemeToggle,
  VTopbar,
  type SegmentedValue,
  type VSegmentedOption,
} from 'vork-ui';
import BrandLogoMark from '@/components/BrandLogoMark.vue';
import type { ProjectModeType } from '@/types/animation';
import { useLlmStore } from '@/store/llm-store';
import { useProjectStore } from '@/store/project-store';

defineOptions({
  name: 'StudioHeader',
});

const route = useRoute();
const projectStore = useProjectStore();
const llmStore = useLlmStore();

const titleDraft = ref<string>(projectStore.project.title);

const modeOptions: VSegmentedOption[] = [
  { label: '单 SVG 动效', value: 'svg', icon: 'wand-sparkles' },
  { label: '多场景解说视频', value: 'video', icon: 'layers' },
];

watch(
  () => projectStore.project.title,
  (nextTitle) => {
    titleDraft.value = nextTitle;
  },
);

const handleTitleBlur = (): void => {
  projectStore.setProjectTitle(titleDraft.value);
};

const handleModeChange = (value: SegmentedValue): void => {
  const mode: ProjectModeType = value === 'video' ? 'video' : 'svg';
  projectStore.switchMode(mode);
  if (route.path !== '/') {
    void navigateTo('/');
  }
};
</script>

<style lang="scss" scoped>
@use '@/styles/mixins' as *;

.brand-link {
  display: inline-flex;
  align-items: center;
  gap: $space-2;
  flex-shrink: 0;
}

.brand-name {
  font-size: $text-md;
  font-weight: 700;
  letter-spacing: -0.01em;
  color: $color-text-primary;
  white-space: nowrap;
}

.project-title-wrap {
  width: 13.5rem;
  min-width: 8rem;
}

.studio-header__right {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: $space-2;
  flex-shrink: 0;
}

.nav-link {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.35rem 0.7rem;
  border-radius: $radius-md;
  font-size: $text-sm;
  color: $color-text-secondary;
  transition: all $transition-fast;

  &:hover {
    background: $color-bg-hover;
    color: $color-text-primary;
  }

  &--active {
    background: $color-accent-primary-soft;
    color: $color-accent-primary-hover;
    font-weight: 600;
  }
}
</style>
