import type {
  ILlmGenerateRequest,
  ILlmGenerateResponse,
  ILlmServerStatus,
  ILlmTestResponse,
  IServerLlmConfigResponse,
} from '@/types/llm';

const parseJsonError = async (response: Response): Promise<string> => {
  try {
    const data = (await response.json()) as {
      statusMessage?: string;
      message?: string;
      error?: string;
    };
    return data.statusMessage || data.message || data.error || `请求失败 (${response.status})`;
  } catch {
    return `请求失败 (${response.status})`;
  }
};

export const fetchServerLlmConfig = async (): Promise<IServerLlmConfigResponse> => {
  const response = await fetch('/api/llm/config');
  if (!response.ok) {
    throw new Error(await parseJsonError(response));
  }
  return (await response.json()) as IServerLlmConfigResponse;
};

export const fetchServerLlmStatus = async (): Promise<ILlmServerStatus> => {
  const data = await fetchServerLlmConfig();
  return data.providers;
};

export const requestLlmGeneration = async (
  payload: ILlmGenerateRequest,
  signal?: AbortSignal,
): Promise<ILlmGenerateResponse> => {
  const response = await fetch('/api/llm/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal,
  });
  if (!response.ok) {
    throw new Error(await parseJsonError(response));
  }
  return (await response.json()) as ILlmGenerateResponse;
};

export const testLlmConnection = async (
  payload: Omit<ILlmGenerateRequest, 'systemPrompt' | 'messages'>,
): Promise<ILlmTestResponse> => {
  const response = await fetch('/api/llm/test', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    return {
      ok: false,
      message: await parseJsonError(response),
    };
  }
  return (await response.json()) as ILlmTestResponse;
};
