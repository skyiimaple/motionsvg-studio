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
            <VButton
              v-if="projectStore.artifactUploadEnabled"
              size="sm"
              variant="outline"
              icon="link"
              :loading="uploadingFormat === 'svg'"
              @click="handleSaveSvgToCloud"
            >
              保存并复制链接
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
            <VButton
              v-if="projectStore.artifactUploadEnabled"
              size="sm"
              variant="outline"
              icon="link"
              :loading="uploadingFormat === 'html'"
              @click="handleSaveHtmlToCloud"
            >
              保存并复制链接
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
            <VButton
              v-if="projectStore.artifactUploadEnabled"
              size="sm"
              variant="outline"
              icon="link"
              :loading="uploadingFormat === 'vue'"
              @click="handleSaveVueToCloud"
            >
              保存并复制链接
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
            <VSelect id="exportFpsSelect" v-model="mediaOptions.fps" :options="fpsOptions" />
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
            <VCheckbox v-model="mediaOptions.includeSubtitles" label="烧录解说字幕条到画面底部" />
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
          <VButton v-if="isExporting" variant="danger" @click="handleCancelExport">
            取消渲染
          </VButton>
          <VButton
            v-if="projectStore.artifactUploadEnabled"
            variant="outline"
            icon="link"
            :loading="isExporting && uploadAfterMediaExport"
            :disabled="isExporting && !uploadAfterMediaExport"
            @click="handleStartMediaExport(true)"
          >
            {{ isExporting && uploadAfterMediaExport ? '正在渲染并上传...' : '渲染并保存到云端' }}
          </VButton>
          <VButton
            variant="primary"
            icon="download"
            :loading="isExporting && !uploadAfterMediaExport"
            :disabled="isExporting && uploadAfterMediaExport"
            @click="handleStartMediaExport(false)"
          >
            {{ isExporting && !uploadAfterMediaExport ? '正在逐帧渲染...' : '开始渲染并下载' }}
          </VButton>
        </div>
      </div>

      <div v-if="projectStore.artifactUploadEnabled" class="cloud-visibility-toggle">
        <VCheckbox v-model="publicShareEnabled" label="公开分享链接（关闭则仅私密归档到文件库）" />
      </div>

      <div v-if="savedArtifacts.length > 0" class="cloud-artifacts">
        <div class="cloud-artifacts-title">已保存到云端的作品</div>
        <div v-for="item in savedArtifacts" :key="item.fileId" class="cloud-artifact-row">
          <span class="cloud-artifact-name">
            {{ item.name }}
            <small class="cloud-artifact-vis">
              {{ item.visibility === 'PUBLIC' ? '· 公开' : '· 私密' }}
            </small>
          </span>
          <VButton
            v-if="item.visibility === 'PUBLIC'"
            size="sm"
            variant="outline"
            icon="copy"
            @click="handleCopyArtifactUrl(item.shareUrl || item.contentPath)"
          >
            复制链接
          </VButton>
        </div>
      </div>
    </div>
  </VModal>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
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
import { MAX_SVG_BYTES, sanitizeSvgMarkup } from '@/utils/svg-sanitizer';

const MAX_CLOUD_UPLOAD_BYTES = 5 * 1024 * 1024;

defineOptions({
  name: 'ExportModal',
});

const projectStore = useProjectStore();
const { pushToast } = useToast();

const activeTab = ref<'code' | 'media'>('code');
const isExporting = ref<boolean>(false);
const uploadAfterMediaExport = ref<boolean>(false);
const publicShareEnabled = ref<boolean>(true);
const uploadingFormat = ref<string | null>(null);
const exportProgress = ref<number>(0);
const exportLabel = ref<string>('准备就绪');
let abortController: AbortController | null = null;

const savedArtifacts = computed(() => projectStore.project.artifacts ?? []);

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

const saveTextArtifactToCloud = async (
  format: 'svg' | 'html' | 'vue',
  content: string,
  mimeType: string,
): Promise<void> => {
  uploadingFormat.value = format;
  try {
    const visibility = publicShareEnabled.value ? 'PUBLIC' : 'HIDDEN';
    const blob = new Blob([content], { type: mimeType });
    if (format === 'svg' && blob.size > MAX_SVG_BYTES) {
      throw new Error('单个 SVG 文件不能超过 1 MB。');
    }
    if (blob.size > MAX_CLOUD_UPLOAD_BYTES) {
      throw new Error('上传文件超过 5 MB 限制，请降低帧率/清晰度或压缩后重试。');
    }
    const uploaded = await projectStore.saveArtifactToCloud({
      file: blob,
      filename: getSafeFilename(format),
      format,
      visibility,
    });
    if (uploaded.visibility === 'PUBLIC') {
      await copyToClipboard(uploaded.shareUrl);
      pushToast(`已保存 .${format} 到云端并复制分享链接`, 'success');
    } else {
      pushToast(`已私密归档 .${format} 到云端文件库`, 'success');
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : '云端保存失败';
    pushToast(message, 'error');
  } finally {
    uploadingFormat.value = null;
  }
};

const handleSaveSvgToCloud = async (): Promise<void> => {
  const safeSvg = sanitizeSvgMarkup(projectStore.activeScene.svgMarkup);
  await saveTextArtifactToCloud('svg', safeSvg, 'image/svg+xml;charset=utf-8');
};

const handleSaveHtmlToCloud = async (): Promise<void> => {
  const html = buildStandaloneHtmlPlayer(projectStore.project);
  await saveTextArtifactToCloud('html', html, 'text/html;charset=utf-8');
};

const handleSaveVueToCloud = async (): Promise<void> => {
  const vueCode = buildVueComponentCode(projectStore.activeScene.svgMarkup);
  await saveTextArtifactToCloud('vue', vueCode, 'text/plain;charset=utf-8');
};

const handleCopyArtifactUrl = async (url: string): Promise<void> => {
  await copyToClipboard(url);
  pushToast('分享链接已复制到剪贴板', 'success');
};

const handleStartMediaExport = async (saveToCloud = false): Promise<void> => {
  isExporting.value = true;
  uploadAfterMediaExport.value = saveToCloud;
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
    const filename = getSafeFilename(mediaOptions.format);
    if (saveToCloud) {
      if (blob.size > MAX_CLOUD_UPLOAD_BYTES) {
        throw new Error('上传文件超过 5 MB 限制，请降低帧率/清晰度或压缩后重试。');
      }
      exportLabel.value = '正在上传到云端文件库...';
      const visibility = publicShareEnabled.value ? 'PUBLIC' : 'HIDDEN';
      const uploaded = await projectStore.saveArtifactToCloud({
        file: blob,
        filename,
        format: mediaOptions.format,
        visibility,
      });
      if (uploaded.visibility === 'PUBLIC') {
        await copyToClipboard(uploaded.shareUrl);
        pushToast(`${mediaOptions.format.toUpperCase()} 已保存到云端并复制分享链接`, 'success');
      } else {
        pushToast(`${mediaOptions.format.toUpperCase()} 已私密归档到云端文件库`, 'success');
      }
    } else {
      downloadBlobFile(filename, blob);
      pushToast(`${mediaOptions.format.toUpperCase()} 导出成功`, 'success');
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : '导出失败';
    pushToast(message, 'error');
  } finally {
    isExporting.value = false;
    uploadAfterMediaExport.value = false;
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
  flex-wrap: wrap;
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
  flex-wrap: wrap;
  gap: $space-2;
}

.cloud-visibility-toggle {
  padding-top: $space-2;
  border-top: 1px solid var(--border-subtle, rgba(255, 255, 255, 0.08));
}

.cloud-artifacts {
  display: flex;
  flex-direction: column;
  gap: $space-2;
  padding-top: $space-3;
  border-top: 1px solid var(--border-subtle, rgba(255, 255, 255, 0.08));
}

.cloud-artifact-vis {
  margin-left: 0.35rem;
  font-size: 0.72rem;
  color: var(--text-secondary, #94a3b8);
}

.cloud-artifacts-title {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--text-secondary, #94a3b8);
}

.cloud-artifact-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: $space-3;
}

.cloud-artifact-name {
  font-size: 0.85rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
