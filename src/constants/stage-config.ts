import type {
  AspectRatioType,
  SceneTransitionType,
  StageBackgroundType,
} from '@/types/animation';

export interface IAspectRatioSpec {
  id: AspectRatioType;
  label: string;
  width: number;
  height: number;
}

export interface IBackgroundSpec {
  id: StageBackgroundType;
  label: string;
  canvasFill: string;
}

export interface ITransitionSpec {
  id: SceneTransitionType;
  label: string;
}

export const ASPECT_RATIO_LIST: IAspectRatioSpec[] = [
  { id: '16:9', label: '16:9 横屏视频', width: 1280, height: 720 },
  { id: '9:16', label: '9:16 竖屏短视频', width: 720, height: 1280 },
  { id: '1:1', label: '1:1 方形社媒', width: 800, height: 800 },
  { id: '4:3', label: '4:3 课件演示', width: 1024, height: 768 },
];

export const STAGE_BACKGROUND_LIST: IBackgroundSpec[] = [
  { id: 'dark-grid', label: '暗色网格', canvasFill: '#0b0e14' },
  { id: 'light-paper', label: '亮色纸张', canvasFill: '#f8fafc' },
  { id: 'checkerboard', label: '透明棋盘', canvasFill: '#131823' },
  { id: 'midnight', label: '深空纯黑', canvasFill: '#05070b' },
];

export const SCENE_TRANSITION_LIST: ITransitionSpec[] = [
  { id: 'fade', label: '淡入淡出' },
  { id: 'slide-left', label: '左滑切换' },
  { id: 'zoom', label: '缩放推进' },
  { id: 'cut', label: '硬切' },
];

export const PLAYBACK_SPEED_OPTIONS: number[] = [0.5, 1, 1.5, 2];

export const DEFAULT_SCENE_DURATION_MS = 4500;
export const TRANSITION_WINDOW_MS = 350;

export const getAspectRatioSpec = (ratio: AspectRatioType): IAspectRatioSpec => {
  return (
    ASPECT_RATIO_LIST.find((item) => item.id === ratio) ?? {
      id: '16:9',
      label: '16:9 横屏视频',
      width: 1280,
      height: 720,
    }
  );
};

export const getBackgroundCanvasFill = (background: StageBackgroundType): string => {
  return (
    STAGE_BACKGROUND_LIST.find((item) => item.id === background)?.canvasFill ?? '#0b0e14'
  );
};
