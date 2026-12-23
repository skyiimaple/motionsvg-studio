import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import {
  cloneAiProviderConfigs,
  isAiManagedModelEnabled,
  isAiProviderEnabled,
  type VAiProviderConfig,
} from 'vork-ui';
import type {
  BuiltinLlmProviderType,
  ILlmServerStatus,
  ILlmSettings,
  LlmProviderType,
} from '@/types/llm';
import { fetchServerLlmStatus } from '@/api/llm-client';

const SETTINGS_STORAGE_KEY = 'motionsvg_llm_settings_v2';

export const DEFAULT_PROVIDERS: VAiProviderConfig[] = [
  {
    id: 'openai',
    name: 'OpenAI',
    baseUrl: 'https://api.openai.com/v1',
    apiKey: '',
    enabled: true,
    models: [
      { id: 'gpt-4o', label: 'GPT-4o', enabled: true, tags: ['推荐'] },
      { id: 'gpt-4.1', label: 'GPT-4.1', enabled: true },
      { id: 'o4-mini', label: 'o4-mini', enabled: true, tags: ['推理'] },
    ],
  },
  {
    id: 'anthropic',
    name: 'Claude (Anthropic)',
    baseUrl: 'https://api.anthropic.com',
    apiKey: '',
    enabled: true,
    models: [
      { id: 'claude-sonnet-4-20250514', label: 'Claude Sonnet 4', enabled: true, tags: ['推荐'] },
      { id: 'claude-3-7-sonnet-20250219', label: 'Claude 3.7 Sonnet', enabled: true },
      { id: 'claude-3-5-haiku-20241022', label: 'Claude 3.5 Haiku', enabled: true, tags: ['快速'] },
    ],
  },
  {
    id: 'gemini',
    name: 'Gemini (Google)',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
    apiKey: '',
    enabled: true,
    models: [
      { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash', enabled: true, tags: ['推荐'] },
      { id: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro', enabled: true },
      { id: 'gemini-2.0-flash', label: 'Gemini 2.0 Flash', enabled: true },
    ],
  },
  {
    id: 'kimi',
    name: 'Kimi (Moonshot)',
    baseUrl: 'https://api.moonshot.cn/v1',
    apiKey: '',
    enabled: true,
    models: [
      { id: 'kimi-k2-0711-preview', label: 'Kimi K2', enabled: true, tags: ['推荐'] },
      { id: 'moonshot-v1-auto', label: 'Moonshot v1 Auto', enabled: true },
      { id: 'moonshot-v1-32k', label: 'Moonshot v1 32K', enabled: true },
    ],
  },
  {
    id: 'glm',
    name: 'GLM (智谱清言)',
    baseUrl: 'https://open.bigmodel.cn/api/paas/v4',
    apiKey: '',
    enabled: true,
    models: [
      { id: 'glm-4.5', label: 'GLM-4.5', enabled: true, tags: ['推荐'] },
      { id: 'glm-4-plus', label: 'GLM-4-Plus', enabled: true },
      { id: 'glm-4-flash', label: 'GLM-4-Flash', enabled: true, tags: ['快速'] },
    ],
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    baseUrl: 'https://api.deepseek.com/v1',
    apiKey: '',
    enabled: true,
    models: [
      { id: 'deepseek-chat', label: 'DeepSeek Chat', enabled: true, tags: ['推荐'] },
      { id: 'deepseek-reasoner', label: 'DeepSeek Reasoner', enabled: true, tags: ['推理'] },
    ],
  },
  {
    id: 'qwen',
    name: 'Qwen (通义千问)',
    baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    apiKey: '',
    enabled: true,
    models: [
      { id: 'qwen-plus', label: 'Qwen Plus', enabled: true, tags: ['推荐'] },
      { id: 'qwen-max', label: 'Qwen Max', enabled: true },
      { id: 'qwen-turbo', label: 'Qwen Turbo', enabled: true, tags: ['快速'] },
    ],
  },
];

interface IPersistedLlmPayload {
  providers: VAiProviderConfig[];
  activeProviderId: string | null;
  activeModelByProvider: Record<string, string>;
  useDemoFallback: boolean;
}

const DEFAULT_SERVER_STATUS: ILlmServerStatus = {
  openai: false,
  anthropic: false,
  gemini: false,
  kimi: false,
  glm: false,
  deepseek: false,
  qwen: false,
};

const stripApiKeys = (list: readonly VAiProviderConfig[]): VAiProviderConfig[] => {
  return cloneAiProviderConfigs(list).map((provider) => ({
    ...provider,
    apiKey: '',
  }));
};

const mergeWithDefaultProviders = (saved: readonly VAiProviderConfig[]): VAiProviderConfig[] => {
  const merged = stripApiKeys(saved);
  const existingIds = new Set(merged.map((item) => item.id));
  for (const preset of DEFAULT_PROVIDERS) {
    if (!existingIds.has(preset.id)) {
      merged.push(cloneAiProviderConfigs([preset])[0]);
    }
  }
  return merged;
};

const resolveDefaultModelId = (provider: VAiProviderConfig | undefined): string => {
  if (!provider) {
    return 'gpt-4o';
  }
  const enabledModel = provider.models.find((item) => isAiManagedModelEnabled(item));
  return enabledModel?.id ?? provider.models[0]?.id ?? '';
};

const loadInitialState = (): IPersistedLlmPayload => {
  const fallback: IPersistedLlmPayload = {
    providers: cloneAiProviderConfigs(DEFAULT_PROVIDERS),
    activeProviderId: DEFAULT_PROVIDERS[0].id,
    activeModelByProvider: {},
    useDemoFallback: true,
  };
  if (!import.meta.client) {
    return fallback;
  }
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) {
      return fallback;
    }
    const parsed = JSON.parse(raw) as Partial<IPersistedLlmPayload>;
    const providers =
      Array.isArray(parsed.providers) && parsed.providers.length > 0
        ? mergeWithDefaultProviders(parsed.providers)
        : fallback.providers;
    const activeProviderId =
      typeof parsed.activeProviderId === 'string' &&
      providers.some((item) => item.id === parsed.activeProviderId)
        ? parsed.activeProviderId
        : (providers[0]?.id ?? null);
    return {
      providers,
      activeProviderId,
      activeModelByProvider:
        parsed.activeModelByProvider && typeof parsed.activeModelByProvider === 'object'
          ? { ...parsed.activeModelByProvider }
          : {},
      useDemoFallback: typeof parsed.useDemoFallback === 'boolean' ? parsed.useDemoFallback : true,
    };
  } catch {
    return fallback;
  }
};

export const useLlmStore = defineStore('llm', () => {
  const initial = loadInitialState();

  // Security rule: keep API keys strictly in memory; never persist apiKey to localStorage
  const providers = ref<VAiProviderConfig[]>(initial.providers);
  const activeProviderId = ref<string | null>(initial.activeProviderId);
  const activeModelByProvider = ref<Record<string, string>>(initial.activeModelByProvider);
  const useDemoFallback = ref<boolean>(initial.useDemoFallback);
  const serverStatus = ref<ILlmServerStatus>({ ...DEFAULT_SERVER_STATUS });
  const isSettingsOpen = ref<boolean>(false);

  const persistSettings = (): void => {
    if (!import.meta.client) {
      return;
    }
    const safePayload: IPersistedLlmPayload = {
      providers: stripApiKeys(providers.value),
      activeProviderId: activeProviderId.value,
      activeModelByProvider: { ...activeModelByProvider.value },
      useDemoFallback: useDemoFallback.value,
    };
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(safePayload));
  };

  const activeProvider = computed<VAiProviderConfig>(() => {
    const found = providers.value.find((item) => item.id === activeProviderId.value);
    if (found) {
      return found;
    }
    const firstEnabled = providers.value.find((item) => isAiProviderEnabled(item));
    return firstEnabled ?? providers.value[0] ?? DEFAULT_PROVIDERS[0];
  });

  const activeModelId = computed<string>(() => {
    const provider = activeProvider.value;
    const savedModelId = activeModelByProvider.value[provider.id];
    if (
      savedModelId &&
      provider.models.some((item) => item.id === savedModelId && isAiManagedModelEnabled(item))
    ) {
      return savedModelId;
    }
    return resolveDefaultModelId(provider);
  });

  const settings = computed<ILlmSettings>(() => {
    const provider = activeProvider.value;
    return {
      provider: provider.id as LlmProviderType,
      model: activeModelId.value,
      baseUrl: (provider.baseUrl ?? '').trim(),
      useDemoFallback: useDemoFallback.value,
    };
  });

  const sessionApiKey = computed<string>(() => {
    return (activeProvider.value.apiKey ?? '').trim();
  });

  const isProviderServerConfigured = (providerId: string): boolean => {
    if (providerId in serverStatus.value) {
      return serverStatus.value[providerId as BuiltinLlmProviderType];
    }
    return false;
  };

  const hasServerEnvKey = computed<boolean>(() => {
    return isProviderServerConfigured(activeProvider.value.id);
  });

  const hasActiveCredentials = computed<boolean>(() => {
    if (!isAiProviderEnabled(activeProvider.value)) {
      return false;
    }
    return hasServerEnvKey.value || sessionApiKey.value.length > 0;
  });

  const isDemoModeActive = computed<boolean>(() => {
    return !hasActiveCredentials.value && useDemoFallback.value;
  });

  const loadServerStatus = async (): Promise<void> => {
    if (!import.meta.client) {
      return;
    }
    try {
      const status = await fetchServerLlmStatus();
      serverStatus.value = {
        ...DEFAULT_SERVER_STATUS,
        ...status,
      };
    } catch {
      // Keep default false flags if offline
    }
  };

  const applySettingsDraft = (
    nextProviders: readonly VAiProviderConfig[],
    nextActiveProviderId: string | null,
    nextActiveModelByProvider: Record<string, string>,
    nextUseDemoFallback: boolean,
  ): void => {
    providers.value = cloneAiProviderConfigs(nextProviders);
    activeProviderId.value =
      nextActiveProviderId && providers.value.some((item) => item.id === nextActiveProviderId)
        ? nextActiveProviderId
        : (providers.value[0]?.id ?? null);
    activeModelByProvider.value = { ...nextActiveModelByProvider };
    useDemoFallback.value = nextUseDemoFallback;
    persistSettings();
  };

  const openSettingsModal = (): void => {
    isSettingsOpen.value = true;
    void loadServerStatus();
  };

  const closeSettingsModal = (): void => {
    isSettingsOpen.value = false;
  };

  return {
    providers,
    activeProviderId,
    activeModelByProvider,
    activeProvider,
    activeModelId,
    useDemoFallback,
    settings,
    sessionApiKey,
    serverStatus,
    isSettingsOpen,
    hasServerEnvKey,
    hasActiveCredentials,
    isDemoModeActive,
    isProviderServerConfigured,
    loadServerStatus,
    applySettingsDraft,
    openSettingsModal,
    closeSettingsModal,
  };
});
