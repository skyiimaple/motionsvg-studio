<template>
  <VModal
    :open="llmStore.isSettingsOpen"
    title="AI 模型接口配置"
    description="支持 OpenAI、Claude、Gemini 及任意兼容接口（通过 Nuxt 服务端转发，无跨域限制）。"
    size="lg"
    @update:open="handleModalOpenChange"
  >
    <div class="settings-body">
      <div class="field-group">
        <span class="field-label">选择模型供应商</span>
        <div class="provider-tabs">
          <button
            v-for="preset in PROVIDER_PRESETS"
            :key="preset.id"
            type="button"
            class="provider-tab"
            :class="{ 'provider-tab--active': llmStore.settings.provider === preset.id }"
            @click="handleProviderSelect(preset.id)"
          >
            <span>{{ preset.label }}</span>
            <VBadge v-if="isProviderServerConfigured(preset.id)" tone="success">
              Env 已配置
            </VBadge>
          </button>
        </div>
      </div>

      <div class="field-grid">
        <VFormField label="推荐模型 / 自定义模型" for-id="llmModelInput">
          <VInput
            id="llmModelInput"
            v-model="modelDraft"
            placeholder="例如：gpt-4o / claude-sonnet-4-20250514"
          />
          <div class="model-quick-tags">
            <VTag
              v-for="m in activePreset.models"
              :key="m"
              clickable
              :selected="modelDraft === m"
              @click="modelDraft = m"
            >
              {{ m }}
            </VTag>
          </div>
        </VFormField>

        <VFormField label="API Base URL" for-id="llmBaseUrlInput">
          <VInput
            id="llmBaseUrlInput"
            v-model="baseUrlDraft"
            type="url"
            placeholder="https://api.openai.com/v1"
          />
        </VFormField>
      </div>

      <p class="base-url-hint">
        自定义地址需为公网 HTTPS，并填写你自己的 API
        Key。使用服务端密钥时会固定走官方或环境变量地址。
      </p>

      <VFormField
        label="API Key（仅存当前页面内存，绝不写入浏览器存储）"
        for-id="llmApiKeyInput"
        :hint="llmStore.hasServerEnvKey ? '检测到服务端环境变量已就绪，可留空直接使用' : undefined"
      >
        <div class="key-input-row">
          <VInput
            id="llmApiKeyInput"
            v-model="apiKeyDraft"
            :type="isKeyVisible ? 'text' : 'password'"
            autocomplete="off"
            placeholder="sk-... / AIza...（官方供应商可留空以使用服务端密钥；自定义接口必须填写）"
          />
          <VButton size="sm" variant="outline" @click="isKeyVisible = !isKeyVisible">
            {{ isKeyVisible ? '隐藏' : '显示' }}
          </VButton>
        </div>
      </VFormField>

      <VCheckbox
        v-model="demoFallbackDraft"
        label="未填写 API Key 时，自动启用内置演示引擎（免 Key 体验完整流程）"
      />

      <div
        v-if="testMessage"
        class="test-result"
        :class="isTestSuccess ? 'test-result--ok' : 'test-result--err'"
      >
        {{ testMessage }}
      </div>
    </div>

    <template #footer>
      <div class="modal-footer-row">
        <VButton
          variant="outline"
          icon="plug-zap"
          :loading="isTesting"
          @click="handleTestConnection"
        >
          {{ isTesting ? '正在测试...' : '测试连接' }}
        </VButton>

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
import { VBadge, VButton, VCheckbox, VFormField, VInput, VModal, VTag } from 'vork-ui';
import type { LlmProviderType } from '@/types/llm';
import { testLlmConnection } from '@/api/llm-client';
import { useToast } from '@/composables/use-toast';
import { PROVIDER_PRESETS, useLlmStore } from '@/store/llm-store';

defineOptions({
  name: 'ApiSettingsModal',
});

const llmStore = useLlmStore();
const { pushToast } = useToast();

const modelDraft = ref<string>(llmStore.settings.model);
const baseUrlDraft = ref<string>(llmStore.settings.baseUrl);
const apiKeyDraft = ref<string>(llmStore.sessionApiKey);
const demoFallbackDraft = ref<boolean>(llmStore.settings.useDemoFallback);
const isKeyVisible = ref<boolean>(false);
const isTesting = ref<boolean>(false);
const testMessage = ref<string>('');
const isTestSuccess = ref<boolean>(false);

const activePreset = computed(() => {
  return (
    PROVIDER_PRESETS.find((item) => item.id === llmStore.settings.provider) ?? PROVIDER_PRESETS[0]
  );
});

watch(
  () => llmStore.isSettingsOpen,
  (isOpen) => {
    if (isOpen) {
      modelDraft.value = llmStore.settings.model;
      baseUrlDraft.value = llmStore.settings.baseUrl;
      apiKeyDraft.value = llmStore.sessionApiKey;
      demoFallbackDraft.value = llmStore.settings.useDemoFallback;
      testMessage.value = '';
    }
  },
);

const handleModalOpenChange = (open: boolean): void => {
  if (!open) {
    llmStore.closeSettingsModal();
  }
};

const isProviderServerConfigured = (provider: LlmProviderType): boolean => {
  if (provider === 'openai') return llmStore.serverStatus.openai;
  if (provider === 'anthropic') return llmStore.serverStatus.anthropic;
  if (provider === 'gemini') return llmStore.serverStatus.gemini;
  return false;
};

const handleProviderSelect = (provider: LlmProviderType): void => {
  llmStore.setProvider(provider);
  modelDraft.value = llmStore.settings.model;
  baseUrlDraft.value = llmStore.settings.baseUrl;
  testMessage.value = '';
};

const handleSaveSettings = (): void => {
  llmStore.updateSettings({
    model: modelDraft.value.trim() || activePreset.value.defaultModel,
    baseUrl: baseUrlDraft.value.trim() || activePreset.value.defaultBaseUrl,
    useDemoFallback: demoFallbackDraft.value,
  });
  llmStore.setSessionApiKey(apiKeyDraft.value.trim());
  llmStore.closeSettingsModal();
  pushToast('模型配置已更新', 'success');
};

const handleTestConnection = async (): Promise<void> => {
  isTesting.value = true;
  testMessage.value = '';
  try {
    const res = await testLlmConnection({
      provider: llmStore.settings.provider,
      model: modelDraft.value.trim(),
      baseUrl: baseUrlDraft.value.trim(),
      apiKey: apiKeyDraft.value.trim(),
    });
    isTestSuccess.value = res.ok;
    testMessage.value = res.message;
  } finally {
    isTesting.value = false;
  }
};
</script>

<style lang="scss" scoped>
.settings-body {
  display: flex;
  flex-direction: column;
  gap: $space-4;
}

.field-group {
  display: flex;
  flex-direction: column;
  gap: $space-2;
}

.field-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: $space-3;
}

.field-label {
  font-size: $text-xs;
  font-weight: 600;
  color: $color-text-secondary;
}

.provider-tabs {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: $space-2;
}

.provider-tab {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: $space-2 $space-3;
  border-radius: $radius-md;
  border: 1px solid $color-border-medium;
  background: $color-bg-card;
  font-size: $text-sm;
  color: $color-text-secondary;

  &--active {
    border-color: $color-accent-primary;
    background: $color-accent-primary-soft;
    color: $color-text-primary;
    font-weight: 600;
  }
}

.base-url-hint {
  margin: 0;
  font-size: $text-xs;
  color: $color-text-secondary;
  line-height: 1.5;
}

.model-quick-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  margin-top: 0.4rem;
}

.key-input-row {
  display: flex;
  gap: $space-2;
  align-items: center;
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
  justify-content: space-between;
  gap: $space-3;
}

.footer-actions {
  display: flex;
  gap: $space-2;
}
</style>
