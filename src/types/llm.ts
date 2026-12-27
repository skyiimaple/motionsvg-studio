export const VORK_FREE_PROVIDER_ID = 'vork-free' as const;

export type BuiltinLlmProviderType =
  'openai' | 'anthropic' | 'gemini' | 'kimi' | 'glm' | 'deepseek' | 'qwen';

export type LlmProviderType =
  | BuiltinLlmProviderType
  | typeof VORK_FREE_PROVIDER_ID
  | 'custom'
  | (string & {});

export interface ILlmSettings {
  provider: LlmProviderType;
  model: string;
  baseUrl: string;
  useDemoFallback: boolean;
}

export type ILlmServerStatus = Record<BuiltinLlmProviderType, boolean>;

export interface IVorkFreeModelOption {
  id: string;
  label: string;
  platformCode: string;
  platformName: string;
  model: string;
}

export interface IVorkFreeStatus {
  configured: boolean;
  defaultModelId: string;
  models: IVorkFreeModelOption[];
}

export interface IServerLlmConfigResponse {
  providers: ILlmServerStatus;
  vorkFree?: IVorkFreeStatus;
}

export interface ILlmMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ILlmGenerateRequest {
  provider: LlmProviderType;
  model: string;
  baseUrl: string;
  apiKey: string;
  systemPrompt: string;
  messages: ILlmMessage[];
  temperature?: number;
}

export interface ILlmGenerateResponse {
  content: string;
  usage?: {
    inputTokens?: number;
    outputTokens?: number;
  };
}

export interface ILlmTestResponse {
  ok: boolean;
  message: string;
}
