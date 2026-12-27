export type ProjectModeType = 'svg' | 'video';

export type AspectRatioType = '16:9' | '9:16' | '1:1' | '4:3';

export type StageBackgroundType = 'dark-grid' | 'light-paper' | 'checkerboard' | 'midnight';

export type SceneTransitionType = 'fade' | 'slide-left' | 'zoom' | 'cut';

export type StylePresetIdType =
  | 'editorial-diagram'
  | 'minimal-tech'
  | 'chalkboard-lesson'
  | 'cursor-demo'
  | 'data-journalism'
  | 'comic-motion'
  | 'neon-cyber'
  | 'marker-sketch'
  | 'keynote-kinetic';

export type TemplateCategoryType = 'tech' | 'edu' | 'data' | 'product' | 'brand' | 'loader';

export interface ISceneItem {
  id: string;
  title: string;
  durationMs: number;
  transition: SceneTransitionType;
  subtitle: string;
  svgMarkup: string;
  stylePreset: StylePresetIdType;
}

export interface IChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  provider?: string;
  model?: string;
  usage?: {
    inputTokens?: number;
    outputTokens?: number;
  };
  snapshotScenes?: ISceneItem[];
}

export interface IProjectArtifactRef {
  fileId: number;
  format: string;
  name: string;
  sizeBytes: number;
  visibility: 'HIDDEN' | 'PUBLIC';
  contentPath: string;
  libraryPath?: string | null;
  shareUrl?: string;
  createdAt: string;
}

export interface ICloudProjectSummary {
  id: string;
  ownerKey: string;
  title: string;
  description: string;
  mode: ProjectModeType;
  aspectRatio: AspectRatioType;
  background: StageBackgroundType;
  stylePreset: StylePresetIdType;
  sceneCount: number;
  artifactCount: number;
  messageCount: number;
  artifacts: IProjectArtifactRef[];
  createdAt: string;
  updatedAt: string;
}

export interface IAnimationProject {
  id: string;
  title: string;
  description: string;
  mode: ProjectModeType;
  aspectRatio: AspectRatioType;
  background: StageBackgroundType;
  stylePreset: StylePresetIdType;
  scenes: ISceneItem[];
  chatHistory: IChatMessage[];
  artifacts?: IProjectArtifactRef[];
  updatedAt: string;
}

export interface IExportVideoOptions {
  format: 'webm' | 'gif';
  fps: 15 | 24 | 30;
  resolution: '720p' | '1080p';
  includeSubtitles: boolean;
}

export interface IStylePreset {
  id: StylePresetIdType;
  name: string;
  badge: string;
  description: string;
  palette: [string, string, string, string];
  promptGuide: string;
}

export interface IShowcaseTemplate {
  id: string;
  title: string;
  description: string;
  prompt: string;
  category: TemplateCategoryType;
  mode: ProjectModeType;
  aspectRatio: AspectRatioType;
  background: StageBackgroundType;
  stylePreset: StylePresetIdType;
  tags: string[];
  scenes: ISceneItem[];
}

export interface ISvgLayerInfo {
  index: number;
  id: string;
  tag: string;
  label: string;
  isHidden: boolean;
}
