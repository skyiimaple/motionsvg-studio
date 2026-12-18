import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import type {
  ILlmServerStatus,
  ILlmSettings,
  IProviderPreset,
  LlmProviderType,
} from '@/types/llm';
import { fetchServerLlmStatus } from '@/api/llm-client';

const SETTINGS_STORAGE_KEY = 'motionsvg_llm_settings_v1';

export const PROVIDER_PRESETS: IProviderPreset[] = [
  {
    id: 'openai',
    label: 'OpenAI',
    defaultBaseUrl: 'https://api.openai.com/v1',
    defaultModel: 'gpt-4o',
    models: ['gpt-4o', 'gpt-4.1', 'o4-mini'],
  },
  {
    id: 'anthropic',
    label: 'Claude (Anthropic)',
    defaultBaseUrl: 'https://api.anthropic.com',
    defaultModel: 'claude-sonnet-4-20250514',
    models: ['claude-sonnet-4-20250514', 'claude-3-7-sonnet-20250219', 'claude-3-5-haiku-20241022'],
  },
  {
    id: 'gemini',
    label: 'Gemini (Google)',
    defaultBaseUrl: 'https://generativelanguage.googleapis.com/v1beta',
    defaultModel: 'gemini-2.5-flash',
    models: ['gemini-2.5-flash', 'gemini-2.5-pro', 'gemini-2.0-flash'],
  },
  {
    id: 'custom',
    label: '自定义 OpenAI 兼容',
    defaultBaseUrl: 'https://api.deepseek.com/v1',
    defaultModel: 'deepseek-chat',
    models: ['deepseek-chat', 'qwen-plus', 'llama-3.3-70b-instruct'],
  },
];

const DEFAULT_SETTINGS: ILlmSettings = {
  provider: 'openai',
  model: 'gpt-4o',
  baseUrl: 'https://api.openai.com/v1',
  useDemoFallback: true,
};

const loadNonSensitiveSettings = (): ILlmSettings => {
  if (!import.meta.client) {
    return { ...DEFAULT_SETTINGS };
  }
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) {
      return { ...DEFAULT_SETTINGS };
    }
    const parsed = JSON.parse(raw) as Partial<ILlmSettings>;
    return {
      provider: parsed.provider ?? DEFAULT_SETTINGS.provider,
      model: parsed.model ?? DEFAULT_SETTINGS.model,
      baseUrl: parsed.baseUrl ?? DEFAULT_SETTINGS.baseUrl,
      useDemoFallback:
        typeof parsed.useDemoFallback === 'boolean'
          ? parsed.useDemoFallback
          : DEFAULT_SETTINGS.useDemoFallback,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
};

export const useLlmStore = defineStore('llm', () => {
  const settings = ref<ILlmSettings>(loadNonSensitiveSettings());
  // Security rule: keep API keys strictly in memory; never persist to localStorage
  const sessionApiKey = ref<string>('');
  const serverStatus = ref<ILlmServerStatus>({
    openai: false,
    anthropic: false,
    gemini: false,
  });
  const isSettingsOpen = ref<boolean>(false);

  const persistSettings = (): void => {
    if (!import.meta.client) {
      return;
    }
    const safePayload: ILlmSettings = {
      provider: settings.value.provider,
      model: settings.value.model,
      baseUrl: settings.value.baseUrl,
      useDemoFallback: settings.value.useDemoFallback,
    };
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(safePayload));
  };

  const hasServerEnvKey = computed<boolean>(() => {
    const p = settings.value.provider;
    if (p === 'openai') return serverStatus.value.openai;
    if (p === 'anthropic') return serverStatus.value.anthropic;
    if (p === 'gemini') return serverStatus.value.gemini;
    return false;
  });

  const hasActiveCredentials = computed<boolean>(() => {
    return sessionApiKey.value.trim().length > 0 || hasServerEnvKey.value;
  });

  const isDemoModeActive = computed<boolean>(() => {
    return !hasActiveCredentials.value && settings.value.useDemoFallback;
  });

  const loadServerStatus = async (): Promise<void> => {
    if (!import.meta.client) {
      return;
    }
    try {
      serverStatus.value = await fetchServerLlmStatus();
    } catch {
      // Keep default false flags if offline
    }
  };

  const setProvider = (provider: LlmProviderType): void => {
    const preset =
      PROVIDER_PRESETS.find((item) => item.id === provider) ?? PROVIDER_PRESETS[0];
    settings.value = {
      ...settings.value,
      provider,
      model: preset.defaultModel,
      baseUrl: preset.defaultBaseUrl,
    };
    persistSettings();
  };

  const updateSettings = (patch: Partial<ILlmSettings>): void => {
    settings.value = {
      ...settings.value,
      ...patch,
    };
    persistSettings();
  };

  const setSessionApiKey = (key: string): void => {
    sessionApiKey.value = key;
  };

  const openSettingsModal = (): void => {
    isSettingsOpen.value = true;
  };

  const closeSettingsModal = (): void => {
    isSettingsOpen.value = false;
  };

  return {
    settings,
    sessionApiKey,
    serverStatus,
    isSettingsOpen,
    hasServerEnvKey,
    hasActiveCredentials,
    isDemoModeActive,
    loadServerStatus,
    setProvider,
    updateSettings,
    setSessionApiKey,
    openSettingsModal,
    closeSettingsModal,
  };
});
