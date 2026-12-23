import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import type {
  AspectRatioType,
  IAnimationProject,
  IChatMessage,
  ISceneItem,
  IShowcaseTemplate,
  ProjectModeType,
  StageBackgroundType,
  StylePresetIdType,
} from '@/types/animation';
import { DEFAULT_SCENE_DURATION_MS } from '@/constants/stage-config';
import { SHOWCASE_TEMPLATES } from '@/constants/templates';
import { requestLlmGeneration } from '@/api/llm-client';
import { useLlmStore } from '@/store/llm-store';
import { generateDemoMultiScenes, generateDemoSingleSvg } from '@/utils/demo-generator';
import {
  buildConversationMessages,
  buildMultiSceneSystemPrompt,
  buildSingleSvgSystemPrompt,
  parseMultiSceneResponse,
  parseSingleSceneJsonResponse,
  parseSingleSvgResponse,
} from '@/utils/llm-prompts';
import { sanitizeSvgMarkup } from '@/utils/svg-sanitizer';

const PROJECT_STORAGE_KEY = 'motionsvg_project_v1';

const cloneScenes = (scenes: ISceneItem[]): ISceneItem[] => {
  return scenes.map((scene) => ({ ...scene }));
};

const createProjectFromTemplate = (template: IShowcaseTemplate): IAnimationProject => {
  const now = Date.now();
  return {
    id: `proj-${template.id}-${now}`,
    title: template.title,
    description: template.description,
    mode: template.mode,
    aspectRatio: template.aspectRatio,
    background: template.background,
    stylePreset: template.stylePreset,
    scenes: cloneScenes(template.scenes),
    chatHistory: [
      {
        id: `msg-prompt-${now}`,
        role: 'user',
        content: template.prompt,
        createdAt: new Date(now - 1000).toISOString(),
      },
      {
        id: `msg-init-${now}`,
        role: 'assistant',
        content: `已载入模板《${template.title}》。上方为该模板对应的参考提示词，你可以直接播放预览，或继续发送指令微调动效与分镜。`,
        createdAt: new Date(now).toISOString(),
        snapshotScenes: cloneScenes(template.scenes),
      },
    ],
    updatedAt: new Date(now).toISOString(),
  };
};

const loadInitialProject = (): IAnimationProject => {
  const defaultProject = createProjectFromTemplate(SHOWCASE_TEMPLATES[0]);
  if (!import.meta.client) {
    return defaultProject;
  }
  try {
    const raw = window.localStorage.getItem(PROJECT_STORAGE_KEY);
    if (!raw) {
      return defaultProject;
    }
    const parsed = JSON.parse(raw) as IAnimationProject;
    if (!Array.isArray(parsed.scenes) || parsed.scenes.length === 0) {
      return defaultProject;
    }
    return parsed;
  } catch {
    return defaultProject;
  }
};

export interface IGeneratePromptOptions {
  prompt: string;
  sceneCount: number;
  refineActiveSceneOnly: boolean;
}

export const useProjectStore = defineStore('project', () => {
  const project = ref<IAnimationProject>(loadInitialProject());
  const workspaceView = ref<'landing' | 'workspace'>('landing');
  const activeSceneIndex = ref<number>(0);
  const isGenerating = ref<boolean>(false);
  const uploadedSvg = ref<string | null>(null);
  const isExportModalOpen = ref<boolean>(false);

  const persistProject = (): void => {
    if (!import.meta.client) {
      return;
    }
    project.value.updatedAt = new Date().toISOString();
    try {
      window.localStorage.setItem(PROJECT_STORAGE_KEY, JSON.stringify(project.value));
    } catch {
      // Ignore storage quota errors
    }
  };

  const visibleScenes = computed<ISceneItem[]>(() => {
    if (project.value.mode === 'svg') {
      return project.value.scenes.slice(0, 1);
    }
    return project.value.scenes;
  });

  const activeScene = computed<ISceneItem>(() => {
    const list = visibleScenes.value;
    const safeIdx = Math.max(0, Math.min(activeSceneIndex.value, list.length - 1));
    return list[safeIdx];
  });

  const totalDurationMs = computed<number>(() => {
    return visibleScenes.value.reduce((sum, scene) => sum + scene.durationMs, 0);
  });

  const enterWorkspace = (): void => {
    workspaceView.value = 'workspace';
  };

  const enterLanding = (): void => {
    workspaceView.value = 'landing';
  };

  const loadTemplate = (templateId: string): void => {
    const found = SHOWCASE_TEMPLATES.find((tpl) => tpl.id === templateId) ?? SHOWCASE_TEMPLATES[0];
    project.value = createProjectFromTemplate(found);
    activeSceneIndex.value = 0;
    uploadedSvg.value = null;
    workspaceView.value = 'workspace';
    persistProject();
  };

  const setProjectTitle = (title: string): void => {
    project.value.title = title.trim() || '未命名动效项目';
    persistProject();
  };

  const switchMode = (mode: ProjectModeType): void => {
    project.value.mode = mode;
    if (mode === 'svg') {
      activeSceneIndex.value = 0;
    }
    persistProject();
  };

  const setAspectRatio = (aspectRatio: AspectRatioType): void => {
    project.value.aspectRatio = aspectRatio;
    persistProject();
  };

  const setBackground = (background: StageBackgroundType): void => {
    project.value.background = background;
    persistProject();
  };

  const setStylePreset = (stylePreset: StylePresetIdType): void => {
    project.value.stylePreset = stylePreset;
    persistProject();
  };

  const selectScene = (index: number): void => {
    const maxIdx = Math.max(0, visibleScenes.value.length - 1);
    activeSceneIndex.value = Math.max(0, Math.min(index, maxIdx));
  };

  const addScene = (): void => {
    const nextNum = project.value.scenes.length + 1;
    const newScene: ISceneItem = {
      id: `scene-${Date.now()}`,
      title: `0${nextNum} · 新增分镜`,
      durationMs: DEFAULT_SCENE_DURATION_MS,
      transition: 'fade',
      subtitle: '在这里填写本幕的解说旁白字幕...',
      stylePreset: project.value.stylePreset,
      svgMarkup: generateDemoSingleSvg(
        `分镜 ${nextNum}`,
        project.value.aspectRatio,
        project.value.stylePreset,
        null,
      ),
    };
    project.value.scenes.push(newScene);
    activeSceneIndex.value = project.value.scenes.length - 1;
    persistProject();
  };

  const duplicateScene = (index: number): void => {
    const target = project.value.scenes[index];
    if (!target) return;
    const copy: ISceneItem = {
      ...target,
      id: `scene-${Date.now()}`,
      title: `${target.title} (副本)`,
    };
    project.value.scenes.splice(index + 1, 0, copy);
    activeSceneIndex.value = index + 1;
    persistProject();
  };

  const deleteScene = (index: number): void => {
    if (project.value.scenes.length <= 1) return;
    project.value.scenes.splice(index, 1);
    activeSceneIndex.value = Math.max(
      0,
      Math.min(activeSceneIndex.value, project.value.scenes.length - 1),
    );
    persistProject();
  };

  const moveScene = (fromIndex: number, delta: -1 | 1): void => {
    const toIndex = fromIndex + delta;
    if (toIndex < 0 || toIndex >= project.value.scenes.length) return;
    const list = [...project.value.scenes];
    const [moved] = list.splice(fromIndex, 1);
    list.splice(toIndex, 0, moved);
    project.value.scenes = list;
    activeSceneIndex.value = toIndex;
    persistProject();
  };

  const updateScene = (index: number, patch: Partial<ISceneItem>): void => {
    const target = project.value.scenes[index];
    if (!target) return;
    project.value.scenes[index] = {
      ...target,
      ...patch,
    };
    persistProject();
  };

  const updateSceneMarkup = (index: number, rawSvg: string): void => {
    const target = project.value.scenes[index];
    if (!target) return;
    project.value.scenes[index] = {
      ...target,
      svgMarkup: sanitizeSvgMarkup(rawSvg),
    };
    persistProject();
  };

  const setUploadedSvg = (rawSvg: string | null): void => {
    uploadedSvg.value = rawSvg ? sanitizeSvgMarkup(rawSvg) : null;
  };

  const restoreSnapshot = (snapshotScenes: ISceneItem[]): void => {
    if (!snapshotScenes.length) return;
    project.value.scenes = cloneScenes(snapshotScenes);
    activeSceneIndex.value = 0;
    persistProject();
  };

  const appendChatMessage = (message: Omit<IChatMessage, 'id' | 'createdAt'>): void => {
    project.value.chatHistory.push({
      ...message,
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
    });
  };

  const generateFromPrompt = async (options: IGeneratePromptOptions): Promise<string> => {
    const trimmedPrompt = options.prompt.trim();
    if (!trimmedPrompt) {
      throw new Error('请输入动画创意或修改指令');
    }

    const llmStore = useLlmStore();
    workspaceView.value = 'workspace';
    const priorChatHistory = project.value.chatHistory.slice();
    appendChatMessage({ role: 'user', content: trimmedPrompt });
    isGenerating.value = true;

    try {
      const shouldUseRealLlm = llmStore.hasActiveCredentials;

      if (!shouldUseRealLlm && !llmStore.settings.useDemoFallback) {
        throw new Error('当前未配置 API Key，请先在右上角“API 配置”中填写密钥或开启演示引擎。');
      }

      if (project.value.mode === 'svg') {
        let nextSvg = '';
        let summaryText = '';

        if (shouldUseRealLlm) {
          const systemPrompt = buildSingleSvgSystemPrompt(
            project.value.aspectRatio,
            project.value.stylePreset,
            Boolean(uploadedSvg.value),
          );
          const userContent = uploadedSvg.value
            ? `${trimmedPrompt}\n\n[STATIC_SVG_TO_ANIMATE]\n${uploadedSvg.value}`
            : trimmedPrompt;

          const response = await requestLlmGeneration({
            provider: llmStore.settings.provider,
            model: llmStore.settings.model,
            baseUrl: llmStore.settings.baseUrl,
            apiKey: llmStore.sessionApiKey,
            systemPrompt,
            messages: buildConversationMessages(
              priorChatHistory,
              `${userContent}\n\n[CURRENT_SVG]\n${activeScene.value.svgMarkup}`,
            ),
            temperature: 0.45,
          });
          nextSvg = parseSingleSvgResponse(response.content);
          summaryText = `已通过 ${llmStore.settings.model} 生成矢量 SVG 动效。`;
        } else {
          nextSvg = generateDemoSingleSvg(
            trimmedPrompt,
            project.value.aspectRatio,
            project.value.stylePreset,
            uploadedSvg.value,
          );
          summaryText =
            '已使用内置演示引擎生成矢量动效（配置 OpenAI / Claude / Gemini API Key 后可解锁完整 AI 自由绘图）。';
        }

        project.value.scenes[0] = {
          ...project.value.scenes[0],
          title: trimmedPrompt.slice(0, 24),
          stylePreset: project.value.stylePreset,
          svgMarkup: nextSvg,
        };
        activeSceneIndex.value = 0;
        appendChatMessage({
          role: 'assistant',
          content: summaryText,
          snapshotScenes: cloneScenes(project.value.scenes),
        });
        persistProject();
        return summaryText;
      }

      // Multi-scene video mode
      if (options.refineActiveSceneOnly) {
        const current = activeScene.value;
        let updatedScene: ISceneItem;
        let summaryText = '';

        if (shouldUseRealLlm) {
          const systemPrompt = buildMultiSceneSystemPrompt(
            project.value.aspectRatio,
            project.value.stylePreset,
            1,
            true,
          );
          const response = await requestLlmGeneration({
            provider: llmStore.settings.provider,
            model: llmStore.settings.model,
            baseUrl: llmStore.settings.baseUrl,
            apiKey: llmStore.sessionApiKey,
            systemPrompt,
            messages: buildConversationMessages(
              priorChatHistory,
              `修改指令：${trimmedPrompt}\n当前分镜标题：${current.title}\n当前字幕：${current.subtitle}\n当前 SVG：\n${current.svgMarkup}`,
            ),
            temperature: 0.4,
          });
          updatedScene = parseSingleSceneJsonResponse(
            response.content,
            project.value.stylePreset,
            current.title,
          );
          summaryText = `已更新第 ${activeSceneIndex.value + 1} 幕《${updatedScene.title}》。`;
        } else {
          const demo = generateDemoMultiScenes(
            trimmedPrompt,
            project.value.aspectRatio,
            project.value.stylePreset,
            2,
          );
          updatedScene = {
            ...demo.scenes[0],
            id: current.id,
            title: current.title,
          };
          summaryText = `演示引擎已更新第 ${activeSceneIndex.value + 1} 幕。`;
        }

        project.value.scenes[activeSceneIndex.value] = updatedScene;
        appendChatMessage({
          role: 'assistant',
          content: summaryText,
          snapshotScenes: cloneScenes(project.value.scenes),
        });
        persistProject();
        return summaryText;
      }

      // Full multi-scene storyboard generation
      let resultTitle = trimmedPrompt.slice(0, 28);
      let resultSummary = '';
      let nextScenes: ISceneItem[] = [];

      if (shouldUseRealLlm) {
        const systemPrompt = buildMultiSceneSystemPrompt(
          project.value.aspectRatio,
          project.value.stylePreset,
          options.sceneCount,
          false,
        );
        const response = await requestLlmGeneration({
          provider: llmStore.settings.provider,
          model: llmStore.settings.model,
          baseUrl: llmStore.settings.baseUrl,
          apiKey: llmStore.sessionApiKey,
          systemPrompt,
          messages: buildConversationMessages(priorChatHistory, trimmedPrompt),
          temperature: 0.5,
        });
        const parsed = parseMultiSceneResponse(
          response.content,
          project.value.stylePreset,
          resultTitle,
        );
        resultTitle = parsed.title;
        resultSummary = parsed.summary;
        nextScenes = parsed.scenes;
      } else {
        const demo = generateDemoMultiScenes(
          trimmedPrompt,
          project.value.aspectRatio,
          project.value.stylePreset,
          options.sceneCount,
        );
        resultTitle = demo.title;
        resultSummary = demo.summary;
        nextScenes = demo.scenes;
      }

      project.value.title = resultTitle;
      project.value.scenes = nextScenes;
      activeSceneIndex.value = 0;
      appendChatMessage({
        role: 'assistant',
        content: resultSummary,
        snapshotScenes: cloneScenes(project.value.scenes),
      });
      persistProject();
      return resultSummary;
    } finally {
      isGenerating.value = false;
    }
  };

  const openExportModal = (): void => {
    isExportModalOpen.value = true;
  };

  const closeExportModal = (): void => {
    isExportModalOpen.value = false;
  };

  return {
    project,
    workspaceView,
    activeSceneIndex,
    visibleScenes,
    activeScene,
    totalDurationMs,
    isGenerating,
    uploadedSvg,
    isExportModalOpen,
    enterWorkspace,
    enterLanding,
    loadTemplate,
    setProjectTitle,
    switchMode,
    setAspectRatio,
    setBackground,
    setStylePreset,
    selectScene,
    addScene,
    duplicateScene,
    deleteScene,
    moveScene,
    updateScene,
    updateSceneMarkup,
    setUploadedSvg,
    restoreSnapshot,
    generateFromPrompt,
    openExportModal,
    closeExportModal,
  };
});
