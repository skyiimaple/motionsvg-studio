import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import {
  cloneAiProviderConfigs,
  isAiManagedModelEnabled,
  isAiProviderEnabled,
  type VAiProviderConfig,
} from 'vork-ui';
import {
  PRAXIS_FREE_PROVIDER_ID,
  type BuiltinLlmProviderType,
  type ILlmServerStatus,
  type ILlmSettings,
  type IPraxisFreeStatus,
  type LlmProviderType,
} from '@/types/llm';
import { fetchServerLlmConfig } from '@/api/llm-client';

const SETTINGS_STORAGE_KEY = 'motionsvg_llm_settings_v2';

export const DEFAULT_PROVIDERS: VAiProviderConfig[] = [
  {
    id: 'openai',
    name: 'OpenAI',
    baseUrl: 'https://api.openai.com/v1',
    apiKey: '',
    enabled: true,
    models: [
      { id: 'gpt-6.1-sol', label: 'GPT-6.1 Sol', enabled: true, tags: ['推荐'] },
      { id: 'gpt-6-astra', label: 'GPT-6 Astra', enabled: true, tags: ['推理'] },
      { id: 'gpt-6-luna', label: 'GPT-6 Luna', enabled: true, tags: ['快速'] },
    ],
  },
  {
    id: 'anthropic',
    name: 'Claude (Anthropic)',
    baseUrl: 'https://api.anthropic.com',
    apiKey: '',
    enabled: true,
    models: [
      { id: 'claude-sonnet-5-6', label: 'Claude Sonnet 5.6', enabled: true, tags: ['推荐'] },
      { id: 'claude-opus-5-6', label: 'Claude Opus 5.6', enabled: true, tags: ['推理'] },
      { id: 'claude-haiku-5-5', label: 'Claude Haiku 5.5', enabled: true, tags: ['快速'] },
    ],
  },
  {
    id: 'gemini',
    name: 'Gemini (Google)',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
    apiKey: '',
    enabled: true,
    models: [
      { id: 'gemini-4-hydrogen', label: 'Gemini 4 Hydrogen', enabled: true, tags: ['推荐'] },
      { id: 'gemini-4-neon', label: 'Gemini 4 Neon', enabled: true, tags: ['推理'] },
      { id: 'gemini-3.8-flash', label: 'Gemini 3.8 Flash', enabled: true, tags: ['快速'] },
    ],
  },
  {
    id: 'kimi',
    name: 'Kimi (Moonshot)',
    baseUrl: 'https://api.moonshot.cn/v1',
    apiKey: '',
    enabled: true,
    models: [
      { id: 'kimi-k3.1-pro', label: 'Kimi K3.1 Pro', enabled: true, tags: ['推荐'] },
      { id: 'kimi-k3.1-pro-highspeed', label: 'Kimi K3.1 Pro Highspeed', enabled: true, tags: ['快速'] },
      { id: 'kimi-k3', label: 'Kimi K3', enabled: true },
    ],
  },
  {
    id: 'glm',
    name: 'GLM (智谱清言)',
    baseUrl: 'https://open.bigmodel.cn/api/paas/v4',
    apiKey: '',
    enabled: true,
    models: [
      { id: 'glm-5.4', label: 'GLM-5.4', enabled: true, tags: ['推荐'] },
      { id: 'glm-5.3', label: 'GLM-5.3', enabled: true, tags: ['推理'] },
      { id: 'glm-5.3-flash', label: 'GLM-5.3 Flash', enabled: true, tags: ['快速'] },
    ],
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    baseUrl: 'https://api.deepseek.com/v1',
    apiKey: '',
    enabled: true,
    models: [
      { id: 'deepseek-flash', label: 'DeepSeek V4.1 Flash', enabled: true, tags: ['推荐'] },
      { id: 'deepseek-v4-pro', label: 'DeepSeek V4 Pro', enabled: true, tags: ['推理'] },
    ],
  },
  {
    id: 'qwen',
    name: 'Qwen (通义千问)',
    baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    apiKey: '',
    enabled: true,
    models: [
      { id: 'qwen3.7-plus', label: 'Qwen 3.7 Plus', enabled: true, tags: ['推荐'] },
      { id: 'qwen4-max', label: 'Qwen 4 Max', enabled: true, tags: ['推理'] },
      { id: 'qwen3.7-flash', label: 'Qwen 3.7 Flash', enabled: true, tags: ['快速'] },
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

const DEFAULT_PRAXIS_FREE_STATUS: IPraxisFreeStatus = {
  configured: false,
  defaultModelId: '',
  models: [],
};

const buildPraxisFreeProvider = (status: IPraxisFreeStatus): VAiProviderConfig => ({
  id: PRAXIS_FREE_PROVIDER_ID,
  name: 'Praxis 免费通道 (Free)',
  baseUrl: '',
  apiKey: '',
  enabled: true,
  models: status.models.map((item) => ({
    id: item.id,
    label: item.label,
    enabled: true,
    tags: item.id === status.defaultModelId ? ['免费', '默认'] : ['免费'],
  })),
});

const stripApiKeys = (list: readonly VAiProviderConfig[]): VAiProviderConfig[] => {
  return cloneAiProviderConfigs(list)
    .filter((provider) => provider.id !== PRAXIS_FREE_PROVIDER_ID)
    .map((provider) => ({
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
    return 'gpt-6.1-sol';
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
  const praxisFree = ref<IPraxisFreeStatus>({ ...DEFAULT_PRAXIS_FREE_STATUS });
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
    if (providerId === PRAXIS_FREE_PROVIDER_ID) {
      return praxisFree.value.configured;
    }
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

  const syncPraxisFreeProvider = (nextFree: IPraxisFreeStatus): void => {
    praxisFree.value = nextFree;
    const withoutFree = providers.value.filter((item) => item.id !== PRAXIS_FREE_PROVIDER_ID);

    if (nextFree.configured && nextFree.models.length > 0) {
      const freeProvider = buildPraxisFreeProvider(nextFree);
      providers.value = [freeProvider, ...withoutFree];
      const savedFreeModel = activeModelByProvider.value[PRAXIS_FREE_PROVIDER_ID];
      if (!savedFreeModel || !nextFree.models.some((item) => item.id === savedFreeModel)) {
        activeModelByProvider.value = {
          ...activeModelByProvider.value,
          [PRAXIS_FREE_PROVIDER_ID]: nextFree.defaultModelId,
        };
      }
      // Auto-select Praxis Free when the currently active provider has no credentials
      if (!hasActiveCredentials.value) {
        activeProviderId.value = PRAXIS_FREE_PROVIDER_ID;
      }
      return;
    }

    providers.value = withoutFree;
    if (activeProviderId.value === PRAXIS_FREE_PROVIDER_ID) {
      activeProviderId.value = withoutFree[0]?.id ?? DEFAULT_PROVIDERS[0].id;
    }
  };

  const loadServerStatus = async (): Promise<void> => {
    if (!import.meta.client) {
      return;
    }
    try {
      const config = await fetchServerLlmConfig();
      serverStatus.value = {
        ...DEFAULT_SERVER_STATUS,
        ...config.providers,
      };
      syncPraxisFreeProvider(config.praxisFree ?? { ...DEFAULT_PRAXIS_FREE_STATUS });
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
