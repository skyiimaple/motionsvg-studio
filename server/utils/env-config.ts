import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { useRuntimeConfig } from '#imports';

let cachedDotEnv: { mtimeMs: number | null; values: Record<string, string> } = {
  mtimeMs: null,
  values: {},
};

export const parseDotEnvFile = (): Record<string, string> => {
  const envPath = join(process.cwd(), '.env');
  if (!existsSync(envPath)) {
    cachedDotEnv = { mtimeMs: null, values: {} };
    return {};
  }
  try {
    const mtimeMs = statSync(envPath).mtimeMs;
    if (cachedDotEnv.mtimeMs === mtimeMs) {
      return cachedDotEnv.values;
    }
    const raw = readFileSync(envPath, 'utf8');
    const result: Record<string, string> = {};
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) {
        continue;
      }
      const eqIndex = trimmed.indexOf('=');
      if (eqIndex <= 0) {
        continue;
      }
      const key = trimmed.slice(0, eqIndex).trim();
      let value = trimmed.slice(eqIndex + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1).trim();
      }
      if (key) {
        result[key] = value;
      }
    }
    cachedDotEnv = { mtimeMs, values: result };
    return result;
  } catch {
    return {};
  }
};

export const readServerEnvValue = (envName: string, configKey?: string): string => {
  const dotEnv = parseDotEnvFile();
  if (dotEnv[envName]) {
    return dotEnv[envName];
  }
  const procVal = (process.env[envName] ?? '').trim();
  if (procVal) {
    return procVal;
  }
  if (!configKey) {
    return '';
  }
  try {
    const config = useRuntimeConfig() as Record<string, unknown>;
    return String(config[configKey] ?? '').trim();
  } catch {
    return '';
  }
};
