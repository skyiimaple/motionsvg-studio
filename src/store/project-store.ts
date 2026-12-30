import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import type {
  AspectRatioType,
  IAnimationProject,
  IChatMessage,
  ICloudProjectSummary,
  IProjectArtifactRef,
  ISceneItem,
  IShowcaseTemplate,
  ProjectModeType,
  StageBackgroundType,
  StylePresetIdType,
} from '@/types/animation';
import { DEFAULT_SCENE_DURATION_MS } from '@/constants/stage-config';
import { SHOWCASE_TEMPLATES } from '@/constants/templates';
import { requestLlmGeneration } from '@/api/llm-client';
import {
  appendCloudProjectMessages,
  fetchCloudProjectDetail,
  fetchCloudStorageStatus,
  listCloudProjects,
  removeCloudProject,
  uploadCloudArtifact,
  upsertCloudProject,
} from '@/api/studio-client';
import { useLlmStore } from '@/store/llm-store';
import { generateDemoMultiScenes, generateDemoSingleSvg } from '@/utils/demo-generator';
import {
  buildConversationMessages,
  buildMultiSceneContextSummary,
  buildMultiSceneSystemPrompt,
  buildSingleSvgSystemPrompt,
  parseMultiSceneResponse,
  parseSingleSceneJsonResponse,
  parseSingleSvgResponse,
} from '@/utils/llm-prompts';
import { assertSvgWithinLimit, sanitizeSvgMarkup } from '@/utils/svg-sanitizer';

const PROJECT_STORAGE_KEY = 'motionsvg_project_v1';

const cloneScenes = (scenes: ISceneItem[]): ISceneItem[] => {
  return scenes.map((scene) => ({ ...scene }));
};

const createBlankProject = (
  title: string,
  mode: ProjectModeType,
  aspectRatio: AspectRatioType,
  background: StageBackgroundType,
  stylePreset: StylePresetIdType,
): IAnimationProject => {
  const now = Date.now();
  return {
    id: `proj-${now}`,
    title: title.trim() || '未命名动效项目',
    description: '',
    mode,
    aspectRatio,
    background,
    stylePreset,
    scenes: [
      {
        id: `scene-${now}-1`,
        title: '01 · 初始场景',
        durationMs: DEFAULT_SCENE_DURATION_MS,
        transition: 'fade',
        subtitle: '',
        stylePreset,
        svgMarkup: generateDemoSingleSvg(title || '新作品', aspectRatio, stylePreset, null),
      },
    ],
    chatHistory: [],
    updatedAt: new Date(now).toISOString(),
  };
};

const pruneProjectSnapshots = (
  source: IAnimationProject,
  maxSnapshotsToKeep: number,
): IAnimationProject => {
  let kept = 0;
  const reversedHistory = [...source.chatHistory].reverse().map((msg) => {
    if (msg.snapshotScenes && msg.snapshotScenes.length > 0) {
      if (kept < maxSnapshotsToKeep) {
        kept += 1;
        return msg;
      }
      return {
        id: msg.id,
        role: msg.role,
        content: msg.content,
        createdAt: msg.createdAt,
      };
    }
    return msg;
  });
  return {
    ...source,
    chatHistory: reversedHistory.reverse(),
  };
};

const createProjectFromTemplate = (template: IShowcaseTemplate): IAnimationProject => {
  const now = Date.now();
  const suffix = Math.random().toString(36).slice(2, 6);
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
        id: `msg-prompt-${now}-${suffix}`,
        role: 'user',
        content: template.prompt,
        createdAt: new Date(now - 1000).toISOString(),
      },
      {
        id: `msg-init-${now}-${suffix}`,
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
  startFreshProject?: boolean;
}

export type TemplateSourceType = 'all' | 'favorites';

export const useProjectStore = defineStore('project', () => {
  const project = ref<IAnimationProject>(loadInitialProject());
  const workspaceView = ref<'landing' | 'workspace'>('landing');
  const activeTemplateId = ref<string | null>(null);
  const templateSource = ref<TemplateSourceType>('all');
  const activeSceneIndex = ref<number>(0);
  const isGenerating = ref<boolean>(false);
  const generatingChars = ref<number>(0);
  const uploadedSvg = ref<string | null>(null);
  const isExportModalOpen = ref<boolean>(false);
  const cloudStorageEnabled = ref<boolean>(false);
  const artifactUploadEnabled = ref<boolean>(false);
  const cloudProjects = ref<ICloudProjectSummary[]>([]);
  const isSyncingCloud = ref<boolean>(false);
  let activeAbortController: AbortController | null = null;
  let cloudSyncTimer: ReturnType<typeof setTimeout> | null = null;
  let pendingCloudSyncSnapshot: {
    project: IAnimationProject;
    includeChatHistory: boolean;
  } | null = null;
  const syncedCloudProjectIds = new Set<string>();

  const cloneProjectSnapshot = (source: IAnimationProject): IAnimationProject => ({
    ...source,
    scenes: cloneScenes(source.scenes),
    chatHistory: source.chatHistory.map((m) => ({ ...m })),
    artifacts: source.artifacts ? source.artifacts.map((a) => ({ ...a })) : [],
  });

  const syncProjectToCloudNow = async (
    includeChatHistory = false,
    targetProject?: IAnimationProject,
  ): Promise<void> => {
    if (!import.meta.client || !cloudStorageEnabled.value) {
      return;
    }
    const snapshot = targetProject ?? project.value;
    const shouldIncludeChat = includeChatHistory || !syncedCloudProjectIds.has(snapshot.id);
    const payload =
      shouldIncludeChat && snapshot.chatHistory.length > 200
        ? { ...snapshot, chatHistory: snapshot.chatHistory.slice(-200) }
        : snapshot;
    isSyncingCloud.value = true;
    try {
      await upsertCloudProject(payload, shouldIncludeChat);
      syncedCloudProjectIds.add(snapshot.id);
      void refreshCloudProjects();
    } catch {
      // Cloud sync is best-effort; localStorage remains authoritative fallback
    } finally {
      isSyncingCloud.value = false;
    }
  };

  const scheduleCloudSync = (includeChatHistory = false): void => {
    if (!import.meta.client || !cloudStorageEnabled.value) {
      return;
    }
    const currentSnapshot = cloneProjectSnapshot(project.value);
    if (pendingCloudSyncSnapshot && pendingCloudSyncSnapshot.project.id !== currentSnapshot.id) {
      const previous = pendingCloudSyncSnapshot;
      pendingCloudSyncSnapshot = null;
      if (cloudSyncTimer) {
        clearTimeout(cloudSyncTimer);
        cloudSyncTimer = null;
      }
      void syncProjectToCloudNow(previous.includeChatHistory, previous.project);
    }
    pendingCloudSyncSnapshot = {
      project: currentSnapshot,
      includeChatHistory:
        includeChatHistory || Boolean(pendingCloudSyncSnapshot?.includeChatHistory),
    };
    if (cloudSyncTimer) {
      clearTimeout(cloudSyncTimer);
    }
    cloudSyncTimer = setTimeout(() => {
      const next = pendingCloudSyncSnapshot;
      pendingCloudSyncSnapshot = null;
      cloudSyncTimer = null;
      if (next) {
        void syncProjectToCloudNow(next.includeChatHistory, next.project);
      }
    }, 800);
  };

  const syncNewMessagesToCloud = (messages: IChatMessage[]): void => {
    if (!import.meta.client || !cloudStorageEnabled.value || messages.length === 0) {
      return;
    }
    const currentId = project.value.id;
    const currentSnapshot = cloneProjectSnapshot(project.value);
    if (!syncedCloudProjectIds.has(currentId)) {
      void syncProjectToCloudNow(true, currentSnapshot);
      return;
    }
    void (async () => {
      try {
        await upsertCloudProject(currentSnapshot, false);
        await appendCloudProjectMessages(currentId, messages);
        void refreshCloudProjects();
      } catch {
        // Fallback to full upsert if project was removed remotely
        try {
          const fallbackPayload =
            currentSnapshot.chatHistory.length > 200
              ? { ...currentSnapshot, chatHistory: currentSnapshot.chatHistory.slice(-200) }
              : currentSnapshot;
          await upsertCloudProject(fallbackPayload, true);
          syncedCloudProjectIds.add(currentId);
          void refreshCloudProjects();
        } catch {
          // Ignore transient network errors
        }
      }
    })();
  };

  const persistProject = (options?: {
    skipCloudSync?: boolean;
    includeChatHistory?: boolean;
  }): void => {
    if (!import.meta.client) {
      return;
    }
    project.value.updatedAt = new Date().toISOString();
    const candidates = [
      project.value,
      pruneProjectSnapshots(project.value, 5),
      pruneProjectSnapshots(project.value, 1),
    ];
    for (const candidate of candidates) {
      try {
        window.localStorage.setItem(PROJECT_STORAGE_KEY, JSON.stringify(candidate));
        break;
      } catch {
        // Retry with fewer persisted snapshots if storage quota is exceeded
      }
    }
    if (!options?.skipCloudSync) {
      scheduleCloudSync(Boolean(options?.includeChatHistory));
    }
  };

  const refreshCloudProjects = async (): Promise<void> => {
    if (!import.meta.client || !cloudStorageEnabled.value) {
      return;
    }
    try {
      const res = await listCloudProjects(1, 30);
      cloudProjects.value = res.list;
      for (const item of res.list) {
        syncedCloudProjectIds.add(item.id);
      }
    } catch {
      // Ignore transient list errors
    }
  };

  const initCloudStorage = async (): Promise<void> => {
    if (!import.meta.client) {
      return;
    }
    try {
      const status = await fetchCloudStorageStatus();
      cloudStorageEnabled.value = Boolean(status.configured);
      artifactUploadEnabled.value = Boolean(status.artifactsConfigured ?? status.configured);
      if (cloudStorageEnabled.value) {
        await refreshCloudProjects();
      }
    } catch {
      cloudStorageEnabled.value = false;
      artifactUploadEnabled.value = false;
    }
  };

  const openCloudProject = async (projectId: string): Promise<void> => {
    const detail = await fetchCloudProjectDetail(projectId);
    project.value = detail;
    syncedCloudProjectIds.add(detail.id);
    activeTemplateId.value = null;
    templateSource.value = 'all';
    activeSceneIndex.value = 0;
    uploadedSvg.value = null;
    workspaceView.value = 'workspace';
    persistProject({ skipCloudSync: true });
  };

  const deleteCloudProject = async (projectId: string): Promise<void> => {
    await removeCloudProject(projectId);
    syncedCloudProjectIds.delete(projectId);
    cloudProjects.value = cloudProjects.value.filter((item) => item.id !== projectId);
  };

  const saveArtifactToCloud = async (options: {
    file: Blob;
    filename: string;
    format: string;
    visibility?: 'HIDDEN' | 'PUBLIC';
  }): Promise<IProjectArtifactRef & { shareUrl: string }> => {
    if (!artifactUploadEnabled.value) {
      throw new Error('服务端尚未配置云端存储（VORK_ASSETS_TOKEN 或 VORK_SERVER_FILE_TOKEN）。');
    }
    const uploaded = await uploadCloudArtifact({
      projectId: project.value.id,
      file: options.file,
      filename: options.filename,
      format: options.format,
      visibility: options.visibility ?? 'PUBLIC',
    });
    const existing = Array.isArray(project.value.artifacts) ? project.value.artifacts : [];
    project.value.artifacts = [
      uploaded,
      ...existing.filter((a) => a.fileId !== uploaded.fileId),
    ].slice(0, 30);
    persistProject({ skipCloudSync: true });
    if (cloudStorageEnabled.value) {
      await syncProjectToCloudNow(false);
      void refreshCloudProjects();
    }
    return uploaded;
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

  const setTemplateSource = (source: TemplateSourceType): void => {
    templateSource.value = source;
  };

  const clearActiveTemplate = (): void => {
    activeTemplateId.value = null;
    templateSource.value = 'all';
  };

  const loadTemplate = (
    templateId: string,
    options?: { source?: TemplateSourceType },
  ): IShowcaseTemplate | null => {
    const found = SHOWCASE_TEMPLATES.find((tpl) => tpl.id === templateId);
    if (!found) {
      return null;
    }
    project.value = createProjectFromTemplate(found);
    activeTemplateId.value = found.id;
    templateSource.value = options?.source ?? 'all';
    activeSceneIndex.value = 0;
    uploadedSvg.value = null;
    workspaceView.value = 'workspace';
    persistProject({ skipCloudSync: true });
    return found;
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
      title: `${String(nextNum).padStart(2, '0')} · 新增分镜`,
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
    const sanitized = sanitizeSvgMarkup(rawSvg);
    assertSvgWithinLimit(sanitized, `第 ${index + 1} 幕 SVG`);
    project.value.scenes[index] = {
      ...target,
      svgMarkup: sanitized,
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

  const appendChatMessage = (message: Omit<IChatMessage, 'id' | 'createdAt'>): string => {
    const id = `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    project.value.chatHistory.push({
      ...message,
      id,
      createdAt: new Date().toISOString(),
    });
    return id;
  };

  const cancelGeneration = (): void => {
    activeAbortController?.abort();
    activeAbortController = null;
  };

  const generateFromPrompt = async (options: IGeneratePromptOptions): Promise<string> => {
    const trimmedPrompt = options.prompt.trim();
    if (!trimmedPrompt) {
      throw new Error('请输入动画创意或修改指令');
    }

    const llmStore = useLlmStore();
    const shouldUseRealLlm = llmStore.hasActiveCredentials;

    if (!shouldUseRealLlm && !llmStore.settings.useDemoFallback) {
      throw new Error('当前未配置 API Key，请先在右上角“API 配置”中填写密钥或开启演示引擎。');
    }

    const controller = new AbortController();
    activeAbortController = controller;

    const prevView = workspaceView.value;
    const prevProject = options.startFreshProject ? project.value : null;
    const isFreshProject = Boolean(options.startFreshProject);
    const priorChatHistory = isFreshProject ? [] : project.value.chatHistory.slice();

    if (isFreshProject) {
      project.value = createBlankProject(
        trimmedPrompt.slice(0, 28),
        project.value.mode,
        project.value.aspectRatio,
        project.value.background,
        project.value.stylePreset,
      );
      activeTemplateId.value = null;
      templateSource.value = 'all';
      activeSceneIndex.value = 0;
    }

    workspaceView.value = 'workspace';
    const pendingUserMsgId = appendChatMessage({ role: 'user', content: trimmedPrompt });
    generatingChars.value = 0;
    isGenerating.value = true;

    try {
      if (project.value.mode === 'svg') {
        let nextSvg = '';
        let summaryText = '';
        let llmMeta: Pick<IChatMessage, 'provider' | 'model' | 'usage'> = {};

        if (shouldUseRealLlm) {
          const systemPrompt = buildSingleSvgSystemPrompt(
            project.value.aspectRatio,
            project.value.stylePreset,
            Boolean(uploadedSvg.value),
          );
          const userContent = uploadedSvg.value
            ? `${trimmedPrompt}\n\n[STATIC_SVG_TO_ANIMATE]\n${uploadedSvg.value}`
            : trimmedPrompt;
          const promptWithContext = isFreshProject
            ? userContent
            : `${userContent}\n\n[CURRENT_SVG]\n${activeScene.value.svgMarkup}`;

          const response = await requestLlmGeneration(
            {
              provider: llmStore.settings.provider,
              model: llmStore.settings.model,
              baseUrl: llmStore.settings.baseUrl,
              apiKey: llmStore.sessionApiKey,
              systemPrompt,
              messages: buildConversationMessages(priorChatHistory, promptWithContext),
              temperature: 0.45,
            },
            controller.signal,
            (chars) => {
              generatingChars.value = chars;
            },
          );
          nextSvg = parseSingleSvgResponse(response.content);
          summaryText = `已通过 ${llmStore.settings.model} 生成矢量 SVG 动效。`;
          llmMeta = {
            provider: String(llmStore.settings.provider),
            model: llmStore.settings.model,
            ...(response.usage ? { usage: response.usage } : {}),
          };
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

        if (isFreshProject) {
          project.value.title = trimmedPrompt.slice(0, 28);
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
          ...llmMeta,
          snapshotScenes: cloneScenes(project.value.scenes),
        });
        persistProject({ skipCloudSync: true });
        syncNewMessagesToCloud(project.value.chatHistory.slice(-2));
        return summaryText;
      }

      // Multi-scene video mode
      if (options.refineActiveSceneOnly) {
        const current = activeScene.value;
        let updatedScene: ISceneItem;
        let summaryText = '';
        let llmMeta: Pick<IChatMessage, 'provider' | 'model' | 'usage'> = {};

        if (shouldUseRealLlm) {
          const systemPrompt = buildMultiSceneSystemPrompt(
            project.value.aspectRatio,
            project.value.stylePreset,
            1,
            true,
          );
          const response = await requestLlmGeneration(
            {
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
            },
            controller.signal,
            (chars) => {
              generatingChars.value = chars;
            },
          );
          updatedScene = parseSingleSceneJsonResponse(
            response.content,
            project.value.stylePreset,
            current.title,
          );
          summaryText = `已更新第 ${activeSceneIndex.value + 1} 幕《${updatedScene.title}》。`;
          llmMeta = {
            provider: String(llmStore.settings.provider),
            model: llmStore.settings.model,
            ...(response.usage ? { usage: response.usage } : {}),
          };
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
          ...llmMeta,
          snapshotScenes: cloneScenes(project.value.scenes),
        });
        persistProject({ skipCloudSync: true });
        syncNewMessagesToCloud(project.value.chatHistory.slice(-2));
        return summaryText;
      }

      // Full multi-scene storyboard generation
      let resultTitle = trimmedPrompt.slice(0, 28);
      let resultSummary = '';
      let nextScenes: ISceneItem[] = [];
      let llmMeta: Pick<IChatMessage, 'provider' | 'model' | 'usage'> = {};

      if (shouldUseRealLlm) {
        const systemPrompt = buildMultiSceneSystemPrompt(
          project.value.aspectRatio,
          project.value.stylePreset,
          options.sceneCount,
          false,
        );
        const storyboardContext =
          !isFreshProject && project.value.scenes.length > 0
            ? buildMultiSceneContextSummary(project.value.scenes)
            : '';
        const promptWithContext = storyboardContext
          ? `${trimmedPrompt}\n\n${storyboardContext}`
          : trimmedPrompt;
        const response = await requestLlmGeneration(
          {
            provider: llmStore.settings.provider,
            model: llmStore.settings.model,
            baseUrl: llmStore.settings.baseUrl,
            apiKey: llmStore.sessionApiKey,
            systemPrompt,
            messages: buildConversationMessages(priorChatHistory, promptWithContext),
            temperature: 0.5,
          },
          controller.signal,
          (chars) => {
            generatingChars.value = chars;
          },
        );
        const parsed = parseMultiSceneResponse(
          response.content,
          project.value.stylePreset,
          resultTitle,
        );
        resultTitle = parsed.title;
        resultSummary = parsed.summary;
        nextScenes = parsed.scenes;
        llmMeta = {
          provider: String(llmStore.settings.provider),
          model: llmStore.settings.model,
          ...(response.usage ? { usage: response.usage } : {}),
        };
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
        ...llmMeta,
        snapshotScenes: cloneScenes(project.value.scenes),
      });
      persistProject({ skipCloudSync: true });
      syncNewMessagesToCloud(project.value.chatHistory.slice(-2));
      return resultSummary;
    } catch (err) {
      if (prevProject) {
        project.value = prevProject;
        workspaceView.value = prevView;
        activeSceneIndex.value = 0;
      } else {
        project.value.chatHistory = project.value.chatHistory.filter(
          (msg) => msg.id !== pendingUserMsgId,
        );
      }
      if (
        (err instanceof DOMException && err.name === 'AbortError') ||
        (err instanceof Error && err.name === 'AbortError')
      ) {
        throw new Error('已取消本次生成');
      }
      throw err;
    } finally {
      if (activeAbortController === controller) {
        activeAbortController = null;
      }
      generatingChars.value = 0;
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
    activeTemplateId,
    templateSource,
    activeSceneIndex,
    visibleScenes,
    activeScene,
    totalDurationMs,
    isGenerating,
    generatingChars,
    uploadedSvg,
    isExportModalOpen,
    cloudStorageEnabled,
    artifactUploadEnabled,
    cloudProjects,
    isSyncingCloud,
    initCloudStorage,
    refreshCloudProjects,
    openCloudProject,
    deleteCloudProject,
    saveArtifactToCloud,
    enterWorkspace,
    enterLanding,
    setTemplateSource,
    clearActiveTemplate,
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
    cancelGeneration,
    openExportModal,
    closeExportModal,
  };
});
