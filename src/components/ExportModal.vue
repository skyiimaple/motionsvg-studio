<template>
  <VModal
    :open="projectStore.isExportModalOpen"
    title="导出动画作品"
    description="支持轻量矢量代码导出，以及浏览器端逐帧合成 WebM 视频与 GIF 动图。"
    size="lg"
    :closable="!isExporting"
    :close-on-mask="!isExporting"
    :close-on-esc="!isExporting"
    @update:open="handleOpenChange"
  >
    <div class="export-body">
      <VTabs v-model="activeTab" :items="exportTabs" variant="line" />

      <div v-if="activeTab === 'code'" class="export-grid">
        <VCard
          title="纯 SVG 动画文件 (.svg)"
          subtitle="导出当前选中幕的纯正矢量动画代码，可直接放入网页或设计稿。"
          padding="md"
        >
          <div class="option-actions">
            <VButton size="sm" variant="outline" icon="copy" @click="handleCopySvg">
              复制代码
            </VButton>
            <VButton size="sm" variant="primary" icon="download" @click="handleDownloadSvg">
              下载 .svg
            </VButton>
          </div>
        </VCard>

        <VCard
          title="独立 HTML 解说播放器 (.html)"
          subtitle="包含全部多场景分镜、转场、字幕与播放控制条的单文件网页。"
          padding="md"
        >
          <div class="option-actions">
            <VButton size="sm" variant="primary" icon="download" @click="handleDownloadHtml">
              下载 .html
            </VButton>
          </div>
        </VCard>

        <VCard
          title="Vue 3 单文件组件 (.vue)"
          subtitle="封装为标准 Vue 3 Composition API 组件，开箱嵌入前端项目。"
          padding="md"
        >
          <div class="option-actions">
            <VButton size="sm" variant="outline" icon="copy" @click="handleCopyVue">
              复制 SFC
            </VButton>
            <VButton size="sm" variant="primary" icon="download" @click="handleDownloadVue">
              下载 .vue
            </VButton>
          </div>
        </VCard>
      </div>

      <div v-else class="media-panel">
        <div class="media-form-grid">
          <VFormField label="导出格式" for-id="exportFormatSelect">
            <VSelect
              id="exportFormatSelect"
              v-model="mediaOptions.format"
              :options="formatOptions"
            />
          </VFormField>

          <VFormField label="帧率 (FPS)" for-id="exportFpsSelect">
            <VSelect
              id="exportFpsSelect"
              v-model="mediaOptions.fps"
              :options="fpsOptions"
            />
          </VFormField>

          <VFormField label="清晰度" for-id="exportResSelect">
            <VSelect
              id="exportResSelect"
              v-model="mediaOptions.resolution"
              :options="resolutionOptions"
              :disabled="mediaOptions.format === 'gif'"
            />
          </VFormField>

          <div class="subtitle-toggle-wrap">
            <VCheckbox
              v-model="mediaOptions.includeSubtitles"
              label="烧录解说字幕条到画面底部"
            />
          </div>
        </div>

        <VProgressBar
          v-if="isExporting || exportProgress > 0"
          :value="exportProgress"
          :max="100"
          :label="exportLabel"
          show-label
        />

        <div class="media-actions">
          <VButton
            v-if="isExporting"
            variant="danger"
            @click="handleCancelExport"
          >
            取消渲染
          </VButton>
          <VButton
            variant="primary"
            icon="download"
            :loading="isExporting"
            @click="handleStartMediaExport"
          >
            {{ isExporting ? '正在逐帧渲染...' : '开始渲染并下载' }}
          </VButton>
        </div>
      </div>
    </div>
  </VModal>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import {
  VButton,
  VCard,
  VCheckbox,
  VFormField,
  VModal,
  VProgressBar,
  VSelect,
  VTabs,
  type VSelectOption,
  type VTabItem,
} from 'vork-ui';
import type { IExportVideoOptions } from '@/types/animation';
import { useToast } from '@/composables/use-toast';
import { useProjectStore } from '@/store/project-store';
import {
  buildStandaloneHtmlPlayer,
  buildVueComponentCode,
  copyToClipboard,
  downloadBlobFile,
  downloadTextFile,
  exportProjectMedia,
} from '@/utils/export-engine';
import { sanitizeSvgMarkup } from '@/utils/svg-sanitizer';

defineOptions({
  name: 'ExportModal',
});

const projectStore = useProjectStore();
const { pushToast } = useToast();

const activeTab = ref<'code' | 'media'>('code');
const isExporting = ref<boolean>(false);
const exportProgress = ref<number>(0);
const exportLabel = ref<string>('准备就绪');
let abortController: AbortController | null = null;

const exportTabs: VTabItem[] = [
  { label: '矢量与前端代码', value: 'code', icon: 'code-xml' },
  { label: '视频 / GIF 渲染', value: 'media', icon: 'play' },
];

const formatOptions: VSelectOption[] = [
  { label: 'WebM 高清视频 (VP9/VP8)', value: 'webm' },
  { label: 'GIF 循环动图', value: 'gif' },
];

const fpsOptions: VSelectOption[] = [
  { label: '15 FPS（体积小，适合 GIF）', value: 15 },
  { label: '24 FPS（电影感流畅）', value: 24 },
  { label: '30 FPS（丝滑高清视频）', value: 30 },
];

const resolutionOptions: VSelectOption[] = [
  { label: '720p（推荐，渲染更快）', value: '720p' },
  { label: '1080p（高分辨率）', value: '1080p' },
];

const mediaOptions = reactive<IExportVideoOptions>({
  format: 'webm',
  fps: 24,
  resolution: '720p',
  includeSubtitles: true,
});

const getSafeFilename = (ext: string): string => {
  const base = projectStore.project.title
    .trim()
    .replace(/[^\u4e00-\u9fa5a-zA-Z0-9_-]+/g, '-')
    .replace(/^-|-$/g, '');
  return `${base || 'motionsvg-project'}.${ext}`;
};

const handleOpenChange = (open: boolean): void => {
  if (!open && !isExporting.value) {
    projectStore.closeExportModal();
  }
};

const handleCopySvg = async (): Promise<void> => {
  const safeSvg = sanitizeSvgMarkup(projectStore.activeScene.svgMarkup);
  await copyToClipboard(safeSvg);
  pushToast('SVG 代码已复制到剪贴板', 'success');
};

const handleDownloadSvg = (): void => {
  const safeSvg = sanitizeSvgMarkup(projectStore.activeScene.svgMarkup);
  downloadTextFile(getSafeFilename('svg'), safeSvg, 'image/svg+xml;charset=utf-8');
  pushToast('已下载 SVG 文件', 'success');
};

const handleDownloadHtml = (): void => {
  const html = buildStandaloneHtmlPlayer(projectStore.project);
  downloadTextFile(getSafeFilename('html'), html, 'text/html;charset=utf-8');
  pushToast('已下载独立 HTML 播放器', 'success');
};

const handleCopyVue = async (): Promise<void> => {
  const vueCode = buildVueComponentCode(projectStore.activeScene.svgMarkup);
  await copyToClipboard(vueCode);
  pushToast('Vue 3 组件代码已复制', 'success');
};

const handleDownloadVue = (): void => {
  const vueCode = buildVueComponentCode(projectStore.activeScene.svgMarkup);
  downloadTextFile(getSafeFilename('vue'), vueCode, 'text/plain;charset=utf-8');
  pushToast('已下载 Vue 3 组件文件', 'success');
};

const handleStartMediaExport = async (): Promise<void> => {
  isExporting.value = true;
  exportProgress.value = 1;
  exportLabel.value = '正在初始化离屏渲染舞台...';
  abortController = new AbortController();

  try {
    const blob = await exportProjectMedia(
      projectStore.project,
      mediaOptions,
      (pct, label) => {
        exportProgress.value = pct;
        exportLabel.value = label;
      },
      abortController.signal,
    );
    downloadBlobFile(getSafeFilename(mediaOptions.format), blob);
    pushToast(`${mediaOptions.format.toUpperCase()} 导出成功`, 'success');
  } catch (err) {
    const message = err instanceof Error ? err.message : '导出失败';
    pushToast(message, 'error');
  } finally {
    isExporting.value = false;
    abortController = null;
  }
};

const handleCancelExport = (): void => {
  abortController?.abort();
};
</script>

<style lang="scss" scoped>
.export-body {
  display: flex;
  flex-direction: column;
  gap: $space-4;
}

.export-grid {
  display: grid;
  grid-template-columns: repeat(1, minmax(0, 1fr));
  gap: $space-3;
}

.option-actions {
  display: flex;
  gap: $space-2;
}

.media-panel {
  display: flex;
  flex-direction: column;
  gap: $space-4;
}

.media-form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: $space-4;
}

.subtitle-toggle-wrap {
  display: flex;
  align-items: flex-end;
  padding-bottom: 0.45rem;
}

.media-actions {
  display: flex;
  justify-content: flex-end;
  gap: $space-2;
}
</style>
