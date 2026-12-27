<template>
  <div class="gallery-scroll">
    <div class="gallery-ambient" aria-hidden="true"></div>

    <section class="gallery-page" aria-label="动画模板广场">
      <header class="gallery-hero">
        <div class="gallery-hero__copy">
          <span class="gallery-eyebrow">
            <span class="gallery-eyebrow__dot"></span>
            <span>{{ gallerySummaryBadge }}</span>
          </span>
          <h1 class="gallery-title">
            <span>SVG 动效与解说视频</span>
            <span class="gallery-title__accent"> 模板广场</span>
          </h1>
          <p class="gallery-subtitle">
            覆盖科技架构、马克笔简图、Keynote
            大字快闪、理工科科普、数据新闻与加载微交互，点击即刻进入工作台二创与导出。
          </p>
        </div>

        <VSegmented
          :model-value="activeMode"
          :options="modeOptions"
          size="sm"
          @update:model-value="handleModeChange"
        />
      </header>

      <div class="gallery-controls">
        <div class="category-pills" role="tablist" aria-label="模板分类筛选">
          <button
            v-for="cat in TEMPLATE_CATEGORIES"
            :key="cat.id"
            type="button"
            class="category-pill"
            :class="{ 'category-pill--active': activeCategory === cat.id }"
            @click="activeCategory = cat.id"
          >
            {{ cat.label }}
          </button>
        </div>

        <div class="gallery-search">
          <VInput v-model="searchQuery" size="sm" placeholder="搜索模板名称、风格或标签..." />
        </div>
      </div>

      <div v-if="filteredTemplates.length > 0" class="template-grid">
        <article
          v-for="tpl in filteredTemplates"
          :key="tpl.id"
          class="template-card"
          @click="handleOpenTemplate(tpl.id)"
        >
          <div class="template-card__preview">
            <img
              :src="toSvgDataUrl(tpl.scenes[0].svgMarkup)"
              :alt="tpl.title"
              loading="lazy"
              class="template-preview-img"
            />
            <button
              type="button"
              class="favorite-star-btn"
              :class="{ 'favorite-star-btn--active': favoritesStore.isFavorite(tpl.id) }"
              :title="favoritesStore.isFavorite(tpl.id) ? '取消收藏' : '收藏模板'"
              :aria-label="favoritesStore.isFavorite(tpl.id) ? '取消收藏' : '收藏模板'"
              @click.stop="handleToggleFavorite(tpl)"
            >
              <VIcon name="star" :size="14" />
            </button>
            <span class="mode-badge">
              {{ tpl.mode === 'video' ? `${tpl.scenes.length} 幕解说` : '单 SVG' }}
            </span>

            <div class="template-card__overlay">
              <span class="template-card__cta">
                <VIcon name="play" :size="15" />
                <span>在工作台打开</span>
              </span>
            </div>
          </div>

          <div class="template-card__body">
            <div class="template-card__top">
              <h2 class="template-name">{{ tpl.title }}</h2>
              <span class="style-chip">{{ getStyleLabel(tpl.stylePreset) }}</span>
            </div>
            <p class="template-desc">{{ tpl.description }}</p>

            <div class="template-card__footer">
              <div class="template-tags">
                <VTag v-for="tag in tpl.tags" :key="tag">{{ tag }}</VTag>
              </div>
              <button type="button" class="prompt-copy-btn" @click.stop="handleCopyPrompt(tpl)">
                <VIcon name="copy" :size="12" />
                <span>复制提示词</span>
              </button>
            </div>
          </div>
        </article>
      </div>

      <div v-else class="gallery-empty">
        <span>{{
          activeMode === 'favorites' && favoritesStore.favoriteCount === 0
            ? '还没有收藏任何模板，点击模板卡片左上角星标即可收藏。'
            : '没有找到符合条件的模板。'
        }}</span>
        <VButton size="sm" variant="outline" @click="resetFilters">
          {{ activeMode === 'favorites' ? '浏览全部模板' : '重置筛选条件' }}
        </VButton>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { navigateTo, useRoute, useSeoMeta } from '#imports';
import {
  VButton,
  VIcon,
  VInput,
  VSegmented,
  VTag,
  type SegmentedValue,
  type VSegmentedOption,
} from 'vork-ui';
import type {
  IShowcaseTemplate,
  ProjectModeType,
  StylePresetIdType,
  TemplateCategoryType,
} from '@/types/animation';
import { getStylePresetById, STYLE_PRESETS } from '@/constants/style-presets';
import { SHOWCASE_TEMPLATES, TEMPLATE_CATEGORIES } from '@/constants/templates';
import { useToast } from '@/composables/use-toast';
import { useProjectStore } from '@/store/project-store';
import { useTemplateFavoritesStore } from '@/store/template-favorites-store';
import { toSvgDataUrl } from '@/utils/svg-sanitizer';

defineOptions({
  name: 'GalleryPage',
});

useSeoMeta({
  title: '模板广场 — MotionSVG Studio',
  description: '浏览并一键二创 AI SVG 矢量动画与多场景解说视频模板。',
});

type GalleryModeType = 'all' | ProjectModeType | 'favorites';

const route = useRoute();
const projectStore = useProjectStore();
const favoritesStore = useTemplateFavoritesStore();
const { pushToast } = useToast();

const gallerySummaryBadge = `${SHOWCASE_TEMPLATES.length} 套精选 Demo · ${STYLE_PRESETS.length} 种视觉风格`;

const activeMode = ref<GalleryModeType>(route.query.tab === 'favorites' ? 'favorites' : 'all');
const activeCategory = ref<'all' | TemplateCategoryType>('all');
const searchQuery = ref<string>('');

onMounted(() => {
  favoritesStore.hydrate();
});

watch(
  () => route.query.tab,
  (tab) => {
    if (tab === 'favorites') {
      activeMode.value = 'favorites';
    } else if (activeMode.value === 'favorites') {
      activeMode.value = 'all';
    }
  },
);

const modeOptions = computed<VSegmentedOption[]>(() => [
  { label: `全部 (${SHOWCASE_TEMPLATES.length})`, value: 'all' },
  {
    label: `多场景解说 (${SHOWCASE_TEMPLATES.filter((t) => t.mode === 'video').length})`,
    value: 'video',
  },
  {
    label: `单 SVG (${SHOWCASE_TEMPLATES.filter((t) => t.mode === 'svg').length})`,
    value: 'svg',
  },
  {
    label: `我的收藏 (${favoritesStore.favoriteCount})`,
    value: 'favorites',
    icon: 'star',
  },
]);

const filteredTemplates = computed(() => {
  const keyword = searchQuery.value.trim().toLowerCase();
  const baseList =
    activeMode.value === 'favorites' ? favoritesStore.favoriteTemplates : SHOWCASE_TEMPLATES;
  return baseList.filter((tpl) => {
    const matchMode =
      activeMode.value === 'all' ||
      activeMode.value === 'favorites' ||
      tpl.mode === activeMode.value;
    const matchCategory = activeCategory.value === 'all' || tpl.category === activeCategory.value;
    if (!matchMode || !matchCategory) return false;
    if (!keyword) return true;
    const styleName = getStylePresetById(tpl.stylePreset).name.toLowerCase();
    return (
      tpl.title.toLowerCase().includes(keyword) ||
      tpl.description.toLowerCase().includes(keyword) ||
      styleName.includes(keyword) ||
      tpl.tags.some((tag) => tag.toLowerCase().includes(keyword))
    );
  });
});

const getStyleLabel = (presetId: StylePresetIdType): string => {
  return getStylePresetById(presetId).name;
};

const handleModeChange = (val: SegmentedValue): void => {
  if (val === 'svg' || val === 'video' || val === 'all' || val === 'favorites') {
    activeMode.value = val;
    const nextQuery = val === 'favorites' ? { tab: 'favorites' } : {};
    void navigateTo({ path: '/gallery', query: nextQuery }, { replace: true });
  }
};

const resetFilters = (): void => {
  activeMode.value = 'all';
  activeCategory.value = 'all';
  searchQuery.value = '';
  if (route.query.tab) {
    void navigateTo({ path: '/gallery', query: {} }, { replace: true });
  }
};

const handleToggleFavorite = (tpl: IShowcaseTemplate): void => {
  const added = favoritesStore.toggleFavorite(tpl.id);
  pushToast(added ? `已收藏「${tpl.title}」` : `已取消收藏「${tpl.title}」`, 'info');
};

const handleOpenTemplate = (templateId: string): void => {
  const fromFavorites = activeMode.value === 'favorites';
  projectStore.loadTemplate(templateId, { source: fromFavorites ? 'favorites' : 'all' });
  pushToast('已载入模板到工作台', 'success');
  void navigateTo({
    path: '/',
    query: fromFavorites ? { template: templateId, from: 'favorites' } : { template: templateId },
  });
};

const handleCopyPrompt = async (tpl: IShowcaseTemplate): Promise<void> => {
  try {
    await navigator.clipboard.writeText(tpl.prompt);
    pushToast(`已复制「${tpl.title}」提示词`, 'success');
  } catch {
    pushToast('复制失败，请手动选中复制', 'error');
  }
};
</script>

<style lang="scss" scoped>
@use '@/styles/mixins' as *;

.gallery-scroll {
  position: relative;
  flex: 1;
  width: 100%;
  height: 100%;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  @include custom-scrollbar;
}

.gallery-ambient {
  position: absolute;
  inset: 0 0 auto 0;
  height: 20rem;
  pointer-events: none;
  background: radial-gradient(
    ellipse 60% 55% at 50% 0%,
    rgba(249, 115, 22, 0.13) 0%,
    rgba(249, 115, 22, 0.02) 52%,
    transparent 76%
  );
}

.gallery-page {
  position: relative;
  z-index: 1;
  width: min(82rem, 100%);
  margin: 0 auto;
  padding: $space-8 $space-6 3.5rem;
  display: flex;
  flex-direction: column;
  gap: $space-6;
}

.gallery-hero {
  @include flex-between;
  align-items: flex-end;
  gap: $space-4;
  flex-wrap: wrap;
}

.gallery-hero__copy {
  display: flex;
  flex-direction: column;
  gap: $space-2;
}

.gallery-eyebrow {
  display: inline-flex;
  align-items: center;
  align-self: flex-start;
  gap: 0.45rem;
  padding: 0.24rem 0.72rem;
  border-radius: $radius-full;
  border: 1px solid rgba(249, 115, 22, 0.28);
  background: rgba(249, 115, 22, 0.1);
  color: $color-accent-primary;
  font-size: $text-xs;
  font-weight: 600;
}

.gallery-eyebrow__dot {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: $color-accent-primary;
}

.gallery-title {
  margin: 0;
  font-size: clamp(1.65rem, 2.8vw, 2.25rem);
  font-weight: 800;
  letter-spacing: -0.02em;
}

.gallery-title__accent {
  color: $color-accent-primary;
}

.gallery-subtitle {
  margin: 0;
  max-width: 44rem;
  font-size: $text-sm;
  color: $color-text-secondary;
  line-height: 1.6;
}

.gallery-controls {
  @include flex-between;
  flex-wrap: wrap;
  gap: $space-3;
}

.category-pills {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.category-pill {
  height: 30px;
  padding: 0 0.85rem;
  border-radius: $radius-full;
  border: 1px solid $color-border-medium;
  background: $color-bg-elevated;
  color: $color-text-secondary;
  font-size: $text-xs;
  font-weight: 600;
  transition: all $transition-fast;

  &:hover {
    border-color: $color-border-strong;
    color: $color-text-primary;
  }

  &--active {
    border-color: $color-accent-primary;
    background: $color-accent-primary;
    color: #ffffff;
    box-shadow: 0 4px 14px rgba(249, 115, 22, 0.32);

    &:hover {
      border-color: $color-accent-primary-hover;
      background: $color-accent-primary-hover;
      color: #ffffff;
    }
  }
}

.gallery-search {
  width: 16.5rem;
  max-width: 100%;
}

.template-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(21.5rem, 1fr));
  gap: $space-5;
}

.template-card {
  cursor: pointer;
  display: flex;
  flex-direction: column;
  border-radius: $radius-lg;
  border: 1px solid $color-border-subtle;
  background: $color-bg-elevated;
  overflow: hidden;
  transition:
    border-color $transition-fast,
    transform $transition-fast,
    box-shadow $transition-fast;

  &:hover {
    border-color: rgba(249, 115, 22, 0.65);
    transform: translateY(-3px);
    box-shadow:
      0 14px 32px rgba(0, 0, 0, 0.3),
      0 0 0 1px rgba(249, 115, 22, 0.2);

    .template-card__overlay {
      opacity: 1;
    }

    .template-card__cta {
      transform: translateY(0) scale(1);
    }
  }
}

.template-card__preview {
  position: relative;
  aspect-ratio: 16 / 9;
  background: #090b10;
  border-bottom: 1px solid $color-border-subtle;
  overflow: hidden;
}

.template-preview-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.favorite-star-btn {
  position: absolute;
  top: 0.6rem;
  left: 0.6rem;
  z-index: 4;
  width: 28px;
  height: 28px;
  border-radius: $radius-full;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: rgba(9, 11, 16, 0.78);
  color: rgba(248, 250, 252, 0.85);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  backdrop-filter: blur(6px);
  transition: all $transition-fast;

  &:hover {
    border-color: rgba(249, 115, 22, 0.75);
    color: #fb923c;
    transform: scale(1.06);
  }

  &--active {
    border-color: rgba(249, 115, 22, 0.85);
    background: rgba(249, 115, 22, 0.92);
    color: #ffffff;

    &:hover {
      background: $color-accent-primary-hover;
      color: #ffffff;
    }
  }
}

.mode-badge {
  position: absolute;
  top: 0.6rem;
  right: 0.6rem;
  z-index: 2;
  padding: 0.16rem 0.56rem;
  border-radius: $radius-full;
  background: rgba(9, 11, 16, 0.8);
  border: 1px solid rgba(255, 255, 255, 0.14);
  color: #f8fafc;
  font-size: 0.7rem;
  font-weight: 600;
  backdrop-filter: blur(6px);
}

.template-card__overlay {
  position: absolute;
  inset: 0;
  z-index: 3;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(9, 11, 16, 0.54);
  backdrop-filter: blur(2px);
  opacity: 0;
  transition: opacity $transition-fast;
}

.template-card__cta {
  display: inline-flex;
  align-items: center;
  gap: 0.42rem;
  padding: 0.52rem 1.15rem;
  border-radius: $radius-full;
  background: $color-accent-primary;
  color: #ffffff;
  font-size: $text-xs;
  font-weight: 700;
  box-shadow: 0 8px 24px rgba(249, 115, 22, 0.45);
  transform: translateY(6px) scale(0.96);
  transition: transform $transition-fast;
}

.template-card__body {
  padding: $space-4;
  display: flex;
  flex-direction: column;
  gap: $space-2;
}

.template-card__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: $space-2;
}

.template-name {
  margin: 0;
  font-size: $text-md;
  font-weight: 700;
  color: $color-text-primary;
  @include text-truncate;
}

.style-chip {
  flex-shrink: 0;
  padding: 0.12rem 0.48rem;
  border-radius: $radius-sm;
  background: rgba(249, 115, 22, 0.12);
  color: $color-accent-primary;
  font-size: 0.7rem;
  font-weight: 600;
}

.template-desc {
  margin: 0;
  font-size: $text-xs;
  color: $color-text-secondary;
  line-height: 1.55;
  min-height: 2.3rem;
}

.template-card__footer {
  margin-top: $space-1;
  padding-top: $space-2;
  border-top: 1px solid $color-border-subtle;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: $space-2;
  flex-wrap: wrap;
}

.template-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}

.prompt-copy-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  height: 26px;
  padding: 0 0.65rem;
  border-radius: $radius-full;
  border: 1px solid rgba(249, 115, 22, 0.32);
  background: $color-bg-card;
  color: $color-accent-primary;
  font-size: 0.72rem;
  font-weight: 600;
  flex-shrink: 0;
  transition: all $transition-fast;

  &:hover {
    border-color: $color-accent-primary;
    background: rgba(249, 115, 22, 0.1);
  }
}

.gallery-empty {
  padding: $space-8 $space-4;
  border-radius: $radius-lg;
  border: 1px dashed $color-border-medium;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: $space-3;
  color: $color-text-secondary;
  font-size: $text-sm;
}
</style>
