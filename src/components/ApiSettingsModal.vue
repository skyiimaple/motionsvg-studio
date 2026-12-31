<template>
  <VModal
    :open="llmStore.isSettingsOpen"
    title="AI 模型接口配置"
    description="内置 OpenAI、Claude、Gemini、Kimi、GLM、DeepSeek、Qwen 及自定义供应商；.env 中配置的密钥优先于页面输入。"
    size="xl"
    @update:open="handleModalOpenChange"
  >
    <div class="settings-body">
      <VAiModelSettings
        v-model="providersDraft"
        v-model:active-provider-id="activeProviderIdDraft"
        :class="{ 'is-vork-free-active': isVorkFreeActive }"
        :show-api-key="!isVorkFreeActive"
        :allow-remove-provider="!isVorkFreeActive"
        :allow-add-model="!isVorkFreeActive"
        :allow-remove-model="!isVorkFreeActive"
      >
        <template #provider-extra="{ provider }">
          <div class="provider-extra-panel">
            <div class="provider-extra-row">
              <div class="provider-extra-meta">
                <VBadge v-if="provider.id === VORK_FREE_PROVIDER_ID" tone="success">
                  Vork 免费网关已就绪（服务端托管与限额，无需填写 Key）
                </VBadge>
                <VBadge v-else-if="llmStore.isProviderServerConfigured(provider.id)" tone="success">
                  .env 密钥已就绪（优先使用）
                </VBadge>
                <VBadge v-else> 未检测到 .env 密钥，将使用页面临时密钥 </VBadge>
              </div>
              <VButton
                size="sm"
                variant="outline"
                icon="plug-zap"
                :loading="testingProviderId === provider.id"
                @click="testConnection(provider)"
              >
                {{ testingProviderId === provider.id ? '正在测试...' : '测试连接' }}
              </VButton>
            </div>

            <div v-if="getEnabledModels(provider).length > 0" class="active-model-row">
              <span class="active-model-label">当前默认模型：</span>
              <div class="active-model-tags">
                <VTag
                  v-for="model in getEnabledModels(provider)"
                  :key="model.id"
                  clickable
                  :selected="getSelectedModelId(provider) === model.id"
                  @click="selectActiveModel(provider.id, model.id)"
                >
                  {{ model.label || model.id }}
                </VTag>
              </div>
            </div>

            <div
              v-if="testResults[provider.id]"
              class="test-result"
              :class="testResults[provider.id].ok ? 'test-result--ok' : 'test-result--err'"
            >
              {{ testResults[provider.id].message }}
            </div>
          </div>
        </template>
      </VAiModelSettings>

      <VCheckbox
        v-model="demoFallbackDraft"
        label="当前供应商未配置 .env 或页面 API Key 时，自动启用内置演示引擎（免 Key 体验完整流程）"
      />
    </div>

    <template #footer>
      <div class="modal-footer-row">
        <div class="footer-actions">
          <VButton variant="ghost" @click="llmStore.closeSettingsModal()"> 取消 </VButton>
          <VButton variant="primary" @click="handleSaveSettings"> 保存配置 </VButton>
        </div>
      </div>
    </template>
  </VModal>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import {
  VAiModelSettings,
  VBadge,
  VButton,
  VCheckbox,
  VModal,
  VTag,
  cloneAiProviderConfigs,
  isAiManagedModelEnabled,
  type VAiManagedModel,
  type VAiProviderConfig,
} from 'vork-ui';
import { testLlmConnection } from '@/api/llm-client';
import { useToast } from '@/composables/use-toast';
import { useLlmStore } from '@/store/llm-store';
import { VORK_FREE_PROVIDER_ID } from '@/types/llm';

defineOptions({
  name: 'ApiSettingsModal',
});

interface ITestFeedback {
  ok: boolean;
  message: string;
}

const llmStore = useLlmStore();
const { pushToast } = useToast();

const providersDraft = ref<VAiProviderConfig[]>(cloneAiProviderConfigs(llmStore.providers));
const activeProviderIdDraft = ref<string | null>(llmStore.activeProviderId);
const activeModelByProviderDraft = ref<Record<string, string>>({
  ...llmStore.activeModelByProvider,
});
const demoFallbackDraft = ref<boolean>(llmStore.useDemoFallback);
const testingProviderId = ref<string | null>(null);
const testResults = ref<Record<string, ITestFeedback>>({});
const isVorkFreeActive = computed<boolean>(
  () => activeProviderIdDraft.value === VORK_FREE_PROVIDER_ID,
);

watch(
  () => llmStore.isSettingsOpen,
  (isOpen) => {
    if (isOpen) {
      providersDraft.value = cloneAiProviderConfigs(llmStore.providers);
      activeProviderIdDraft.value = llmStore.activeProviderId;
      activeModelByProviderDraft.value = { ...llmStore.activeModelByProvider };
      demoFallbackDraft.value = llmStore.useDemoFallback;
      testResults.value = {};
    }
  },
);

const getEnabledModels = (provider: VAiProviderConfig): VAiManagedModel[] => {
  return provider.models.filter((item) => isAiManagedModelEnabled(item));
};

const getSelectedModelId = (provider: VAiProviderConfig): string => {
  const enabled = getEnabledModels(provider);
  const chosen = activeModelByProviderDraft.value[provider.id];
  if (chosen && enabled.some((item) => item.id === chosen)) {
    return chosen;
  }
  return enabled[0]?.id ?? provider.models[0]?.id ?? '';
};

const selectActiveModel = (providerId: string, modelId: string): void => {
  activeModelByProviderDraft.value = {
    ...activeModelByProviderDraft.value,
    [providerId]: modelId,
  };
};

const handleModalOpenChange = (open: boolean): void => {
  if (!open) {
    llmStore.closeSettingsModal();
  }
};

const testConnection = async (provider: VAiProviderConfig): Promise<void> => {
  const modelId = getSelectedModelId(provider);
  if (!modelId) {
    testResults.value = {
      ...testResults.value,
      [provider.id]: { ok: false, message: '请先为该供应商启用或新增至少一个模型。' },
    };
    return;
  }

  testingProviderId.value = provider.id;
  try {
    const isVorkFree = provider.id === VORK_FREE_PROVIDER_ID;
    const res = await testLlmConnection({
      provider: provider.id,
      model: modelId,
      baseUrl: isVorkFree ? '' : (provider.baseUrl ?? '').trim(),
      apiKey: isVorkFree ? '' : (provider.apiKey ?? '').trim(),
    });
    testResults.value = {
      ...testResults.value,
      [provider.id]: { ok: res.ok, message: res.message },
    };
  } finally {
    testingProviderId.value = null;
  }
};

const handleSaveSettings = (): void => {
  llmStore.applySettingsDraft(
    providersDraft.value,
    activeProviderIdDraft.value,
    activeModelByProviderDraft.value,
    demoFallbackDraft.value,
  );
  llmStore.closeSettingsModal();
  pushToast('模型配置已更新', 'success');
};
</script>

<style lang="scss" scoped>
.settings-body {
  display: flex;
  flex-direction: column;
  gap: $space-4;
}

.is-vork-free-active :deep(.vk-ai-settings__fields) {
  display: none;
}

.provider-extra-panel {
  display: flex;
  flex-direction: column;
  gap: $space-3;
  padding-top: $space-2;
}

.provider-extra-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: $space-3;
  flex-wrap: wrap;
}

.provider-extra-meta {
  display: flex;
  align-items: center;
  gap: $space-2;
}

.active-model-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: $space-2;
}

.active-model-label {
  font-size: $text-xs;
  font-weight: 600;
  color: $color-text-secondary;
}

.active-model-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}

.test-result {
  padding: $space-3;
  border-radius: $radius-md;
  font-size: $text-xs;

  &--ok {
    background: $color-success-soft;
    color: $color-success;
  }

  &--err {
    background: $color-error-soft;
    color: $color-error;
  }
}

.modal-footer-row {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: $space-3;
}

.footer-actions {
  display: flex;
  gap: $space-2;
}
</style>
