export type BuiltinLlmProviderType =
  'openai' | 'anthropic' | 'gemini' | 'kimi' | 'glm' | 'deepseek' | 'qwen';

export type LlmProviderType = BuiltinLlmProviderType | 'custom' | (string & {});

export interface ILlmSettings {
  provider: LlmProviderType;
  model: string;
  baseUrl: string;
  useDemoFallback: boolean;
}

export type ILlmServerStatus = Record<BuiltinLlmProviderType, boolean>;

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
