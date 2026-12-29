import { defineNuxtPlugin, useRuntimeConfig } from '#imports';
import { loadRemoteIcons } from 'vork-ui';

export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig();
  const base = String(config.public?.vorkAssetsBaseUrl ?? '')
    .trim()
    .replace(/\/+$/, '');
  if (!base || base === 'off') {
    return;
  }
  void loadRemoteIcons(`${base}/icons/manifest.json`).catch(() => {});
});
