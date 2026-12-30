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
  onProgress?: (chars: number) => void,
): Promise<ILlmGenerateResponse> => {
  const response = await fetch('/api/llm/generate', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'text/event-stream, application/json',
    },
    body: JSON.stringify(payload),
    signal,
  });
  if (!response.ok) {
    throw new Error(await parseJsonError(response));
  }

  const contentType = (response.headers.get('content-type') ?? '').toLowerCase();
  if (!contentType.includes('text/event-stream') || !response.body) {
    return (await response.json()) as ILlmGenerateResponse;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let doneResult: ILlmGenerateResponse | null = null;

  const processLine = (line: string): void => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith(':') || !trimmed.startsWith('data:')) {
      return;
    }
    const raw = trimmed.slice(5).trim();
    if (!raw || raw === '[DONE]') {
      return;
    }
    let parsed: {
      type?: string;
      chars?: number;
      content?: string;
      usage?: ILlmGenerateResponse['usage'];
      message?: string;
    };
    try {
      parsed = JSON.parse(raw) as typeof parsed;
    } catch {
      return;
    }
    if (parsed.type === 'progress') {
      onProgress?.(Number(parsed.chars) || 0);
    } else if (parsed.type === 'error') {
      throw new Error(parsed.message || '模型生成失败');
    } else if (parsed.type === 'done') {
      doneResult = {
        content: String(parsed.content ?? ''),
        ...(parsed.usage ? { usage: parsed.usage } : {}),
      };
    }
  };

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) {
        break;
      }
      buffer += decoder.decode(value, { stream: true });
      let newlineIdx = buffer.indexOf('\n');
      while (newlineIdx !== -1) {
        const line = buffer.slice(0, newlineIdx);
        buffer = buffer.slice(newlineIdx + 1);
        processLine(line);
        newlineIdx = buffer.indexOf('\n');
      }
    }
    buffer += decoder.decode();
    if (buffer.trim()) {
      processLine(buffer);
    }
  } finally {
    reader.releaseLock();
  }

  if (!doneResult) {
    throw new Error('连接中断，未收到完整生成结果，请重试。');
  }
  return doneResult;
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
