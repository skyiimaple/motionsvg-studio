import type { IGifencModule } from 'gifenc';
import type {
  IAnimationProject,
  IExportVideoOptions,
  ISceneItem,
  SceneTransitionType,
} from '@/types/animation';
import {
  TRANSITION_WINDOW_MS,
  getAspectRatioSpec,
  getBackgroundCanvasFill,
} from '@/constants/stage-config';
import { buildStageSrcdoc } from '@/utils/stage-runtime';
import { sanitizeSvgMarkup } from '@/utils/svg-sanitizer';

export const downloadTextFile = (filename: string, content: string, mimeType: string): void => {
  const blob = new Blob([content], { type: mimeType });
  downloadBlobFile(filename, blob);
};

export const downloadBlobFile = (filename: string, blob: Blob): void => {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1500);
};

export const copyToClipboard = async (text: string): Promise<boolean> => {
  if (typeof navigator !== 'undefined' && navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return true;
  }
  if (typeof document === 'undefined') {
    return false;
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', 'true');
  textarea.style.position = 'fixed';
  textarea.style.left = '-9999px';
  document.body.appendChild(textarea);
  textarea.select();
  const isCopied = document.execCommand('copy');
  textarea.remove();
  return isCopied;
};

export const buildVueComponentCode = (svgMarkup: string, componentName = 'AnimatedSvg'): string => {
  const safeSvg = sanitizeSvgMarkup(svgMarkup)
    .split('\n')
    .map((line) => `    ${line}`)
    .join('\n');

  return `<template>
  <div class="animated-svg-wrapper">
${safeSvg}
  </div>
</template>

<script setup lang="ts">
defineOptions({
  name: '${componentName}',
});
</script>

<style scoped>
.animated-svg-wrapper {
  width: 100%;
  height: auto;
  display: inline-block;
}
.animated-svg-wrapper svg {
  width: 100%;
  height: auto;
  display: block;
}
</style>
`;
};

const escapeHtml = (input: string): string => {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
};

export const buildStandaloneHtmlPlayer = (project: IAnimationProject): string => {
  const ratio = getAspectRatioSpec(project.aspectRatio);
  const bgFill = getBackgroundCanvasFill(project.background);
  const scenesToExport = project.mode === 'svg' ? project.scenes.slice(0, 1) : project.scenes;

  const serializedScenes = JSON.stringify(
    scenesToExport.map((scene) => ({
      title: scene.title,
      durationMs: scene.durationMs,
      transition: scene.transition,
      subtitle: project.mode === 'video' ? scene.subtitle : '',
      svgMarkup: sanitizeSvgMarkup(scene.svgMarkup),
    })),
  ).replace(/<\/script>/gi, '<\\/script>');

  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(project.title)} — MotionSVG Player</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      background: #0b0e14;
      color: #f1f5f9;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 24px;
      gap: 16px;
    }
    .stage {
      width: min(960px, 100%);
      aspect-ratio: ${ratio.width} / ${ratio.height};
      background: ${bgFill};
      border-radius: 16px;
      overflow: hidden;
      position: relative;
      border: 1px solid rgba(255,255,255,0.12);
      box-shadow: 0 24px 60px rgba(0,0,0,0.5);
    }
    .stage svg { width: 100%; height: 100%; display: block; }
    .stage--enter-fade { animation: msFadeIn 320ms ease-out; }
    .stage--enter-slide-left { animation: msSlideIn 320ms ease-out; }
    .stage--enter-zoom { animation: msZoomIn 320ms ease-out; }
    @keyframes msFadeIn { from { opacity: 0.2; } to { opacity: 1; } }
    @keyframes msSlideIn { from { opacity: 0.4; transform: translateX(3%); } to { opacity: 1; transform: translateX(0); } }
    @keyframes msZoomIn { from { opacity: 0.4; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
    .subtitle {
      position: absolute;
      left: 50%;
      bottom: 20px;
      transform: translateX(-50%);
      max-width: 82%;
      padding: 10px 18px;
      border-radius: 999px;
      background: rgba(11,14,20,0.86);
      font-size: 16px;
      text-align: center;
    }
    .controls { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; justify-content: center; }
    button {
      padding: 8px 14px;
      border-radius: 8px;
      border: 1px solid rgba(255,255,255,0.18);
      background: #1c2333;
      color: #f1f5f9;
      cursor: pointer;
    }
    button:hover { background: #273047; }
    #statusLabel { font-size: 14px; color: #cbd5e1; }
  </style>
</head>
<body>
  <div class="stage" id="stage"></div>
  <div class="controls">
    <button id="prevBtn">上一幕</button>
    <button id="toggleBtn">暂停</button>
    <button id="nextBtn">下一幕</button>
    <button id="replayBtn">重播全部</button>
    <span id="statusLabel"></span>
  </div>
  <script>
    const scenes = ${serializedScenes};
    const stage = document.getElementById('stage');
    const statusLabel = document.getElementById('statusLabel');
    const toggleBtn = document.getElementById('toggleBtn');
    let idx = 0;
    let timer = null;
    let isPlaying = true;
    let sceneStartedAt = 0;
    let remainingMs = 4500;

    function syncSvgPlayback(playing) {
      if (typeof document.getAnimations === 'function') {
        document.getAnimations().forEach((anim) => {
          if (playing) anim.play();
          else anim.pause();
        });
      }
      const svg = stage.querySelector('svg');
      if (svg) {
        if (playing && typeof svg.unpauseAnimations === 'function') svg.unpauseAnimations();
        else if (!playing && typeof svg.pauseAnimations === 'function') svg.pauseAnimations();
      }
    }

    function scheduleNext(delayMs) {
      clearTimeout(timer);
      if (!isPlaying) return;
      sceneStartedAt = Date.now();
      remainingMs = Math.max(200, delayMs);
      timer = setTimeout(() => showScene(idx + 1), remainingMs);
    }

    function applyTransition(tr) {
      stage.classList.remove('stage--enter-fade', 'stage--enter-slide-left', 'stage--enter-zoom');
      if (tr === 'fade' || tr === 'slide-left' || tr === 'zoom') {
        void stage.offsetWidth;
        stage.classList.add('stage--enter-' + tr);
      }
    }

    function showScene(i) {
      idx = (i + scenes.length) % scenes.length;
      const scene = scenes[idx];
      stage.innerHTML = scene.svgMarkup + (scene.subtitle ? '<div class="subtitle"></div>' : '');
      const subEl = stage.querySelector('.subtitle');
      if (subEl) subEl.textContent = scene.subtitle;
      applyTransition(scene.transition);
      statusLabel.textContent = (idx + 1) + ' / ' + scenes.length + ' · ' + scene.title;
      remainingMs = scene.durationMs || 4500;
      syncSvgPlayback(isPlaying);
      if (isPlaying) {
        scheduleNext(remainingMs);
      } else {
        clearTimeout(timer);
      }
    }

    function setPlaying(nextPlaying) {
      isPlaying = nextPlaying;
      toggleBtn.textContent = isPlaying ? '暂停' : '播放';
      syncSvgPlayback(isPlaying);
      if (isPlaying) {
        scheduleNext(remainingMs);
      } else {
        clearTimeout(timer);
        remainingMs = Math.max(200, remainingMs - (Date.now() - sceneStartedAt));
      }
    }

    document.getElementById('prevBtn').addEventListener('click', () => showScene(idx - 1));
    document.getElementById('nextBtn').addEventListener('click', () => showScene(idx + 1));
    toggleBtn.addEventListener('click', () => setPlaying(!isPlaying));
    document.getElementById('replayBtn').addEventListener('click', () => {
      isPlaying = true;
      toggleBtn.textContent = '暂停';
      showScene(0);
    });
    showScene(0);
  ${'<'}/script>
</body>
</html>`;
};

const waitForStageReady = (iframe: HTMLIFrameElement): Promise<void> => {
  return new Promise((resolve) => {
    const handler = (event: MessageEvent): void => {
      if (event.source !== iframe.contentWindow) {
        return;
      }
      if (event.data && event.data.type === 'STAGE_READY') {
        window.removeEventListener('message', handler);
        resolve();
      }
    };
    window.addEventListener('message', handler);
    window.setTimeout(() => {
      window.removeEventListener('message', handler);
      resolve();
    }, 1000);
  });
};

const captureBakedSvgFrame = (
  iframe: HTMLIFrameElement,
  timeMs: number,
  width: number,
  height: number,
): Promise<string> => {
  return new Promise((resolve, reject) => {
    const requestId = `req-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const timeoutId = window.setTimeout(() => {
      window.removeEventListener('message', handler);
      reject(new Error('渲染帧超时，请重试。'));
    }, 3000);

    const handler = (event: MessageEvent): void => {
      if (event.source !== iframe.contentWindow) {
        return;
      }
      const data = event.data as { type?: string; requestId?: string; svgMarkup?: string } | null;
      if (data && data.type === 'FRAME_CAPTURED' && data.requestId === requestId) {
        window.clearTimeout(timeoutId);
        window.removeEventListener('message', handler);
        resolve(data.svgMarkup ?? '');
      }
    };

    window.addEventListener('message', handler);
    iframe.contentWindow?.postMessage(
      { type: 'CAPTURE_FRAME', requestId, timeMs, width, height },
      '*',
    );
  });
};

const rasterizeSvgToImage = (svgMarkup: string): Promise<HTMLImageElement> => {
  return new Promise((resolve, reject) => {
    const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('SVG 栅格化失败'));
    };
    img.src = url;
  });
};

const drawSubtitleBar = (
  ctx: CanvasRenderingContext2D,
  text: string,
  width: number,
  height: number,
): void => {
  if (!text.trim()) {
    return;
  }
  const fontSize = Math.max(18, Math.round(height * 0.032));
  ctx.save();
  ctx.font = `600 ${fontSize}px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif`;
  const metrics = ctx.measureText(text);
  const padX = Math.round(fontSize * 1.1);
  const boxW = Math.min(width - 64, metrics.width + padX * 2);
  const boxH = Math.round(fontSize * 2);
  const boxX = Math.round((width - boxW) / 2);
  const boxY = height - boxH - Math.round(height * 0.045);

  ctx.fillStyle = 'rgba(11, 14, 20, 0.85)';
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, Math.round(boxH / 2));
  ctx.fill();

  ctx.fillStyle = '#f8fafc';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, width / 2, boxY + boxH / 2, boxW - padX);
  ctx.restore();
};

const applyCanvasTransition = (
  ctx: CanvasRenderingContext2D,
  transition: SceneTransitionType,
  localTimeMs: number,
  width: number,
  height: number,
): void => {
  if (transition === 'cut' || localTimeMs >= TRANSITION_WINDOW_MS) {
    return;
  }
  const t = Math.max(0, Math.min(1, localTimeMs / TRANSITION_WINDOW_MS));
  if (transition === 'fade') {
    ctx.globalAlpha = t;
    return;
  }
  if (transition === 'slide-left') {
    ctx.globalAlpha = t;
    ctx.translate((1 - t) * width * 0.14, 0);
    return;
  }
  if (transition === 'zoom') {
    const scale = 0.92 + 0.08 * t;
    ctx.globalAlpha = t;
    ctx.translate(width / 2, height / 2);
    ctx.scale(scale, scale);
    ctx.translate(-width / 2, -height / 2);
  }
};

const resolveExportResolution = (
  project: IAnimationProject,
  resolution: '720p' | '1080p',
  format: 'webm' | 'gif',
): { width: number; height: number } => {
  const base = getAspectRatioSpec(project.aspectRatio);
  if (format === 'gif') {
    const scale = Math.min(1, 640 / Math.max(base.width, base.height));
    return {
      width: Math.round((base.width * scale) / 2) * 2,
      height: Math.round((base.height * scale) / 2) * 2,
    };
  }
  const multiplier = resolution === '1080p' ? 1.5 : 1;
  return {
    width: Math.round((base.width * multiplier) / 2) * 2,
    height: Math.round((base.height * multiplier) / 2) * 2,
  };
};

export const computeFrameWaitMs = (
  frameIndex: number,
  frameIntervalMs: number,
  startTimeMs: number,
  nowMs: number,
): number => {
  const targetElapsedMs = (frameIndex + 1) * frameIntervalMs;
  const actualElapsedMs = nowMs - startTimeMs;
  return Math.max(0, Math.round(targetElapsedMs - actualElapsedMs));
};

const pickWebmMimeType = (): string => {
  const candidates = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
  for (const mime of candidates) {
    if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(mime)) {
      return mime;
    }
  }
  return 'video/webm';
};

const loadGifenc = async (): Promise<IGifencModule> => {
  const mod = await import('gifenc');
  if (typeof mod.GIFEncoder === 'function') {
    return mod;
  }
  return mod.default;
};

export const exportProjectMedia = async (
  project: IAnimationProject,
  options: IExportVideoOptions,
  onProgress: (percent: number, label: string) => void,
  signal?: AbortSignal,
): Promise<Blob> => {
  const scenes: ISceneItem[] = project.mode === 'svg' ? project.scenes.slice(0, 1) : project.scenes;
  const { width, height } = resolveExportResolution(project, options.resolution, options.format);
  const bgFill = getBackgroundCanvasFill(project.background);
  const frameIntervalMs = 1000 / options.fps;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    throw new Error('无法初始化离屏 Canvas 上下文。');
  }

  const iframe = document.createElement('iframe');
  iframe.setAttribute('sandbox', 'allow-scripts');
  iframe.style.position = 'fixed';
  iframe.style.left = '-9999px';
  iframe.style.top = '-9999px';
  iframe.style.width = `${width}px`;
  iframe.style.height = `${height}px`;
  document.body.appendChild(iframe);

  const gifencApi = options.format === 'gif' ? await loadGifenc() : null;
  const gif = gifencApi ? gifencApi.GIFEncoder() : null;
  let recorder: MediaRecorder | null = null;
  const recordedChunks: BlobPart[] = [];
  let recorderDonePromise: Promise<Blob> | null = null;

  if (options.format === 'webm') {
    const mimeType = pickWebmMimeType();
    const stream = canvas.captureStream(options.fps);
    recorder = new MediaRecorder(stream, {
      mimeType,
      videoBitsPerSecond: 4_500_000,
    });
    recorder.ondataavailable = (ev) => {
      if (ev.data.size > 0) {
        recordedChunks.push(ev.data);
      }
    };
    recorderDonePromise = new Promise((resolve) => {
      if (!recorder) {
        resolve(new Blob());
        return;
      }
      recorder.onstop = () => {
        resolve(new Blob(recordedChunks, { type: mimeType }));
      };
    });
    recorder.start();
  }

  try {
    const totalFrames = scenes.reduce(
      (sum, scene) => sum + Math.max(1, Math.ceil(scene.durationMs / frameIntervalMs)),
      0,
    );
    let processedFrames = 0;

    for (let sIdx = 0; sIdx < scenes.length; sIdx += 1) {
      const scene = scenes[sIdx];
      if (recorder && sIdx > 0 && recorder.state === 'recording') {
        recorder.pause();
      }
      iframe.srcdoc = buildStageSrcdoc(scene.svgMarkup, project.background);
      await waitForStageReady(iframe);
      if (recorder && recorder.state === 'paused') {
        recorder.resume();
      }

      const sceneWallStartMs = performance.now();
      const sceneFrames = Math.max(1, Math.ceil(scene.durationMs / frameIntervalMs));
      for (let f = 0; f < sceneFrames; f += 1) {
        if (signal?.aborted) {
          throw new Error('已取消导出');
        }
        const localTimeMs = Math.min(scene.durationMs, Math.round(f * frameIntervalMs));
        const bakedSvg = await captureBakedSvgFrame(iframe, localTimeMs, width, height);
        const img = await rasterizeSvgToImage(bakedSvg);

        ctx.save();
        ctx.fillStyle = bgFill;
        ctx.fillRect(0, 0, width, height);
        applyCanvasTransition(ctx, scene.transition, localTimeMs, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        ctx.restore();

        if (options.includeSubtitles && project.mode === 'video' && scene.subtitle) {
          drawSubtitleBar(ctx, scene.subtitle, width, height);
        }

        if (gif && gifencApi) {
          const imageData = ctx.getImageData(0, 0, width, height);
          const palette = gifencApi.quantize(imageData.data, 256);
          const index = gifencApi.applyPalette(imageData.data, palette);
          gif.writeFrame(index, width, height, {
            palette,
            delay: Math.round(frameIntervalMs),
            repeat: 0,
          });
        } else {
          const waitMs = computeFrameWaitMs(
            f,
            frameIntervalMs,
            sceneWallStartMs,
            performance.now(),
          );
          await new Promise((resolve) => window.setTimeout(resolve, waitMs));
        }

        processedFrames += 1;
        const pct = Math.min(99, Math.round((processedFrames / totalFrames) * 100));
        onProgress(
          pct,
          `正在渲染第 ${sIdx + 1}/${scenes.length} 幕 (${processedFrames}/${totalFrames} 帧)`,
        );
      }
    }

    if (gif) {
      gif.finish();
      onProgress(100, 'GIF 编码完成');
      return new Blob([new Uint8Array(gif.bytes())], { type: 'image/gif' });
    }

    if (recorder && recorderDonePromise) {
      recorder.stop();
      onProgress(100, 'WebM 封装完成');
      return await recorderDonePromise;
    }

    throw new Error('不支持的导出格式');
  } finally {
    if (recorder && recorder.state !== 'inactive') {
      recorder.stop();
    }
    iframe.remove();
  }
};
