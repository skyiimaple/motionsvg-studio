import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import type { IShowcaseTemplate } from '@/types/animation';
import { SHOWCASE_TEMPLATES } from '@/constants/templates';

const FAVORITES_STORAGE_KEY = 'motionsvg_favorite_templates_v1';

const VALID_TEMPLATE_IDS = new Set<string>(SHOWCASE_TEMPLATES.map((item) => item.id));

const sanitizeFavoriteIds = (raw: unknown): string[] => {
  if (!Array.isArray(raw)) {
    return [];
  }
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of raw) {
    if (typeof item === 'string' && VALID_TEMPLATE_IDS.has(item) && !seen.has(item)) {
      seen.add(item);
      result.push(item);
    }
  }
  return result;
};

export const useTemplateFavoritesStore = defineStore('template-favorites', () => {
  const favoriteIds = ref<string[]>([]);
  const hydrated = ref<boolean>(false);

  const persist = (): void => {
    if (!import.meta.client) {
      return;
    }
    try {
      window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favoriteIds.value));
    } catch {
      // Ignore storage quota or privacy-mode errors
    }
  };

  const hydrate = (): void => {
    if (!import.meta.client || hydrated.value) {
      return;
    }
    hydrated.value = true;
    try {
      const raw = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
      if (!raw) {
        return;
      }
      favoriteIds.value = sanitizeFavoriteIds(JSON.parse(raw));
    } catch {
      favoriteIds.value = [];
    }
  };

  const favoriteIdSet = computed<Set<string>>(() => new Set(favoriteIds.value));

  const favoriteTemplates = computed<IShowcaseTemplate[]>(() => {
    const set = favoriteIdSet.value;
    if (set.size === 0) {
      return [];
    }
    return SHOWCASE_TEMPLATES.filter((tpl) => set.has(tpl.id));
  });

  const favoriteCount = computed<number>(() => favoriteTemplates.value.length);

  const isFavorite = (templateId: string): boolean => {
    return favoriteIdSet.value.has(templateId);
  };

  const toggleFavorite = (templateId: string): boolean => {
    if (!VALID_TEMPLATE_IDS.has(templateId)) {
      return false;
    }
    hydrate();
    if (favoriteIdSet.value.has(templateId)) {
      favoriteIds.value = favoriteIds.value.filter((id) => id !== templateId);
      persist();
      return false;
    }
    favoriteIds.value = [...favoriteIds.value, templateId];
    persist();
    return true;
  };

  return {
    favoriteIds,
    favoriteIdSet,
    favoriteTemplates,
    favoriteCount,
    hydrated,
    hydrate,
    isFavorite,
    toggleFavorite,
  };
});
