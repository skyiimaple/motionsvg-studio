import type {
  IAnimationProject,
  IChatMessage,
  ICloudProjectSummary,
  IProjectArtifactRef,
} from '@/types/animation';

const parseError = async (response: Response): Promise<string> => {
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

export interface ICloudStorageStatus {
  configured: boolean;
  artifactsConfigured?: boolean;
  artifactsProvider?: 'vork-assets' | 'vork-server' | null;
}

export const fetchCloudStorageStatus = async (): Promise<ICloudStorageStatus> => {
  const res = await fetch('/api/studio/status');
  if (!res.ok) {
    return { configured: false, artifactsConfigured: false, artifactsProvider: null };
  }
  return (await res.json()) as ICloudStorageStatus;
};

export const listCloudProjects = async (
  pageIndex = 1,
  pageSize = 20,
): Promise<{ list: ICloudProjectSummary[]; total: number }> => {
  const res = await fetch(`/api/studio/projects?pageIndex=${pageIndex}&pageSize=${pageSize}`);
  if (!res.ok) {
    throw new Error(await parseError(res));
  }
  return (await res.json()) as { list: ICloudProjectSummary[]; total: number };
};

export const fetchCloudProjectDetail = async (id: string): Promise<IAnimationProject> => {
  const res = await fetch(`/api/studio/projects/${encodeURIComponent(id)}`);
  if (!res.ok) {
    throw new Error(await parseError(res));
  }
  return (await res.json()) as IAnimationProject;
};

export const upsertCloudProject = async (
  project: IAnimationProject,
  includeChatHistory = false,
): Promise<ICloudProjectSummary> => {
  const res = await fetch(`/api/studio/projects/${encodeURIComponent(project.id)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: project.title,
      description: project.description,
      mode: project.mode,
      aspectRatio: project.aspectRatio,
      background: project.background,
      stylePreset: project.stylePreset,
      scenes: project.scenes,
      artifacts: project.artifacts ?? [],
      ...(includeChatHistory ? { chatHistory: project.chatHistory } : {}),
    }),
  });
  if (!res.ok) {
    throw new Error(await parseError(res));
  }
  return (await res.json()) as ICloudProjectSummary;
};

export const appendCloudProjectMessages = async (
  projectId: string,
  messages: IChatMessage[],
): Promise<void> => {
  if (messages.length === 0) {
    return;
  }
  const res = await fetch(`/api/studio/projects/${encodeURIComponent(projectId)}/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages }),
  });
  if (!res.ok) {
    throw new Error(await parseError(res));
  }
};

export const removeCloudProject = async (id: string): Promise<void> => {
  const res = await fetch(`/api/studio/projects/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  if (!res.ok) {
    throw new Error(await parseError(res));
  }
};

export const uploadCloudArtifact = async (options: {
  projectId: string;
  file: Blob;
  filename: string;
  format: string;
  visibility?: 'HIDDEN' | 'PUBLIC';
}): Promise<IProjectArtifactRef & { shareUrl: string }> => {
  const form = new FormData();
  form.set('file', options.file, options.filename);
  form.set('projectId', options.projectId);
  form.set('filename', options.filename);
  form.set('format', options.format);
  form.set('visibility', options.visibility ?? 'PUBLIC');

  const res = await fetch('/api/studio/artifacts', {
    method: 'POST',
    body: form,
  });
  if (!res.ok) {
    throw new Error(await parseError(res));
  }
  return (await res.json()) as IProjectArtifactRef & { shareUrl: string };
};
