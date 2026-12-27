export const safePathSegment = (raw: string, fallback: string, maxLen = 64): string => {
  const cleaned = raw.replace(/[^A-Za-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '');
  return cleaned.slice(0, maxLen) || fallback;
};

export const safeArtifactFilename = (raw: string, format: string): string => {
  const safeFormat =
    format
      .trim()
      .toLowerCase()
      .replace(/^\.+/, '')
      .replace(/[^a-z0-9]+/g, '') || 'bin';

  const leaf = (raw.split(/[/\\]/).pop() ?? '').trim();
  const dotIdx = leaf.lastIndexOf('.');
  const rawBase = dotIdx > 0 ? leaf.slice(0, dotIdx) : leaf;
  const cleanedBase = rawBase
    .replace(/[^A-Za-z0-9_-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^[-_]+|[-_]+$/g, '')
    .slice(0, 48)
    .replace(/[-_]+$/g, '');

  return `${cleanedBase || 'artifact'}.${safeFormat}`;
};
