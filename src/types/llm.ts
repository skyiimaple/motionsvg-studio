export type LlmProviderType = 'openai' | 'anthropic' | 'gemini' | 'custom';

export interface ILlmSettings {
  provider: LlmProviderType;
  model: string;
  baseUrl: string;
  useDemoFallback: boolean;
}

export interface ILlmServerStatus {
  openai: boolean;
  anthropic: boolean;
  gemini: boolean;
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

export interface IProviderPreset {
  id: LlmProviderType;
  label: string;
  defaultBaseUrl: string;
  defaultModel: string;
  models: string[];
}
