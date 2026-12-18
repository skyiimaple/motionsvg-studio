<template>
  <div class="gallery-scroll">
    <section class="gallery-page" aria-label="动画模板广场">
      <header class="gallery-hero">
        <div>
          <h1 class="gallery-title">SVG 动效与解说视频模板广场</h1>
          <p class="gallery-subtitle">
            精选 6 套自包含矢量动画与多场景科普分镜模板，点击即可在工作台实时预览、二创与导出。
          </p>
        </div>

        <VFilterPills
          :model-value="activeFilter"
          :options="filterOptions"
          @update:model-value="handleFilterChange"
        />
      </header>

      <div class="template-grid">
        <VCard
          v-for="tpl in filteredTemplates"
          :key="tpl.id"
          padding="none"
          hoverable
        >
          <div class="template-card__preview">
            <img
              :src="toSvgDataUrl(tpl.scenes[0].svgMarkup)"
              :alt="tpl.title"
              loading="lazy"
              class="template-preview-img"
            />
            <div class="mode-badge-wrap">
              <VBadge tone="accent">
                {{ tpl.mode === 'video' ? `${tpl.scenes.length} 幕解说` : '单 SVG' }}
              </VBadge>
            </div>
          </div>

          <div class="template-card__body">
            <h2 class="template-name">{{ tpl.title }}</h2>
            <p class="template-desc">{{ tpl.description }}</p>

            <div class="template-tags">
              <VTag v-for="tag in tpl.tags" :key="tag">{{ tag }}</VTag>
            </div>

            <VButton
              variant="primary"
              size="sm"
              icon="play"
              block
              @click="handleOpenTemplate(tpl.id)"
            >
              在工作台打开
            </VButton>
          </div>
        </VCard>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { navigateTo, useSeoMeta } from '#imports';
import {
  VBadge,
  VButton,
  VCard,
  VFilterPills,
  VTag,
  type FilterValue,
  type VFilterPillOption,
} from 'vork-ui';
import type { ProjectModeType } from '@/types/animation';
import { SHOWCASE_TEMPLATES } from '@/constants/templates';
import { useToast } from '@/composables/use-toast';
import { useProjectStore } from '@/store/project-store';
import { toSvgDataUrl } from '@/utils/svg-sanitizer';

defineOptions({
  name: 'GalleryPage',
});

useSeoMeta({
  title: '模板广场 — MotionSVG Studio',
  description: '浏览并一键二创 AI SVG 矢量动画与多场景解说视频模板。',
});

const projectStore = useProjectStore();
const { pushToast } = useToast();

const activeFilter = ref<'all' | ProjectModeType>('all');

const filterOptions: VFilterPillOption[] = [
  { label: '全部', value: 'all', count: SHOWCASE_TEMPLATES.length },
  {
    label: '单 SVG 动效',
    value: 'svg',
    count: SHOWCASE_TEMPLATES.filter((t) => t.mode === 'svg').length,
  },
  {
    label: '多场景解说视频',
    value: 'video',
    count: SHOWCASE_TEMPLATES.filter((t) => t.mode === 'video').length,
  },
];

const filteredTemplates = computed(() => {
  if (activeFilter.value === 'all') {
    return SHOWCASE_TEMPLATES;
  }
  return SHOWCASE_TEMPLATES.filter((tpl) => tpl.mode === activeFilter.value);
});

const handleFilterChange = (val: FilterValue | readonly FilterValue[]): void => {
  if (val === 'svg' || val === 'video' || val === 'all') {
    activeFilter.value = val;
  }
};

const handleOpenTemplate = (templateId: string): void => {
  projectStore.loadTemplate(templateId);
  pushToast('已载入模板到工作台', 'success');
  void navigateTo('/');
};
</script>

<style lang="scss" scoped>
@use '@/styles/mixins' as *;

.gallery-scroll {
  flex: 1;
  width: 100%;
  height: 100%;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  @include custom-scrollbar;
}

.gallery-page {
  width: min(80rem, 100%);
  margin: 0 auto;
  padding: $space-8 $space-6;
  display: flex;
  flex-direction: column;
  gap: $space-6;
}

.gallery-hero {
  @include flex-between;
  gap: $space-4;
  flex-wrap: wrap;
}

.gallery-title {
  margin: 0;
  font-size: $text-2xl;
  font-weight: 800;
}

.gallery-subtitle {
  margin: $space-1 0 0;
  font-size: $text-sm;
  color: $color-text-secondary;
}

.template-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(21rem, 1fr));
  gap: $space-5;
}

.template-card__preview {
  position: relative;
  aspect-ratio: 16 / 9;
  background: $color-bg-canvas;
  border-bottom: 1px solid $color-border-subtle;
  overflow: hidden;
}

.template-preview-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.mode-badge-wrap {
  position: absolute;
  top: $space-3;
  right: $space-3;
}

.template-card__body {
  padding: $space-4;
  display: flex;
  flex-direction: column;
  gap: $space-2;
}

.template-name {
  margin: 0;
  font-size: $text-md;
  font-weight: 700;
}

.template-desc {
  margin: 0;
  font-size: $text-xs;
  color: $color-text-secondary;
  line-height: 1.5;
  min-height: 2.3rem;
}

.template-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  margin: $space-1 0;
}
</style>
