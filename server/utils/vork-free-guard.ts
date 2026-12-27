export const DEFAULT_VORK_FREE_ORIGINS = ['https://svg.vorkweb.cn'] as const;
export const DEFAULT_VORK_SERVER_FREE_IP_RPM = 5;
export const DEFAULT_VORK_SERVER_FREE_IP_DAILY_LIMIT = 30;
export const DEFAULT_VORK_SERVER_FREE_TEST_IP_DAILY_LIMIT = 10;

const MINUTE_WINDOW_MS = 60_000;
const minuteBuckets = new Map<string, number[]>();
const dailyBuckets = new Map<string, { day: string; count: number }>();

export interface IVorkFreeOriginOptions {
  allowedOrigins?: readonly string[];
  allowLocalhost?: boolean;
}

export interface IVorkFreeQuotaOptions {
  rpmLimit?: number;
  dailyLimit?: number;
}

export interface IVorkFreeCheckResult {
  ok: boolean;
  statusCode?: number;
  message?: string;
}

export const resetVorkFreeGuardState = (): void => {
  minuteBuckets.clear();
  dailyBuckets.clear();
};

const normalizeOrigin = (raw: string): string | null => {
  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    return parsed.origin.toLowerCase();
  } catch {
    return null;
  }
};

export const parseAllowedOriginsEnv = (raw?: string): string[] => {
  const trimmed = (raw ?? '').trim();
  if (!trimmed) {
    return [...DEFAULT_VORK_FREE_ORIGINS];
  }
  const origins = trimmed
    .split(',')
    .map((item) => normalizeOrigin(item))
    .filter((item): item is string => Boolean(item));
  return origins.length > 0 ? origins : [...DEFAULT_VORK_FREE_ORIGINS];
};

const isLocalhostOrigin = (origin: string): boolean => {
  try {
    const parsed = new URL(origin);
    return (
      parsed.protocol === 'http:' &&
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')
    );
  } catch {
    return false;
  }
};

export const checkVorkFreeOrigin = (
  originHeader: string | undefined,
  refererHeader: string | undefined,
  options: IVorkFreeOriginOptions = {},
): IVorkFreeCheckResult => {
  const candidate = normalizeOrigin(originHeader ?? '') ?? normalizeOrigin(refererHeader ?? '');
  if (!candidate) {
    return {
      ok: false,
      statusCode: 403,
      message: '禁止未知来源调用免费通道，请从 MotionSVG Studio 页面内发起请求。',
    };
  }

  const allowed = (options.allowedOrigins ?? DEFAULT_VORK_FREE_ORIGINS)
    .map((item) => normalizeOrigin(item))
    .filter((item): item is string => Boolean(item));

  if (allowed.includes(candidate)) {
    return { ok: true };
  }

  if (options.allowLocalhost && isLocalhostOrigin(candidate)) {
    return { ok: true };
  }

  return {
    ok: false,
    statusCode: 403,
    message: '当前来源域名未被授权调用免费通道。',
  };
};

const shanghaiDayKey = (nowMs: number): string => {
  const shanghaiMs = nowMs + 8 * 60 * 60 * 1000;
  return new Date(shanghaiMs).toISOString().slice(0, 10);
};

const pruneMinuteBuckets = (nowMs: number): void => {
  if (minuteBuckets.size < 500) {
    return;
  }
  for (const [key, stamps] of minuteBuckets) {
    const fresh = stamps.filter((t) => nowMs - t < MINUTE_WINDOW_MS);
    if (fresh.length === 0) {
      minuteBuckets.delete(key);
    } else {
      minuteBuckets.set(key, fresh);
    }
  }
};

const pruneDailyBuckets = (today: string): void => {
  if (dailyBuckets.size < 500) {
    return;
  }
  for (const [key, entry] of dailyBuckets) {
    if (entry.day !== today) {
      dailyBuckets.delete(key);
    }
  }
};

export const checkVorkFreeIpQuota = (
  ip: string,
  bucket: 'generate' | 'test',
  options: IVorkFreeQuotaOptions = {},
  nowMs = Date.now(),
): IVorkFreeCheckResult => {
  const rpmLimit =
    typeof options.rpmLimit === 'number' && options.rpmLimit > 0
      ? Math.floor(options.rpmLimit)
      : DEFAULT_VORK_SERVER_FREE_IP_RPM;
  const defaultDaily =
    bucket === 'test'
      ? DEFAULT_VORK_SERVER_FREE_TEST_IP_DAILY_LIMIT
      : DEFAULT_VORK_SERVER_FREE_IP_DAILY_LIMIT;
  const dailyLimit =
    typeof options.dailyLimit === 'number' && options.dailyLimit > 0
      ? Math.floor(options.dailyLimit)
      : defaultDaily;

  const key = `vork-free:${bucket}:${ip || 'unknown'}`;
  const today = shanghaiDayKey(nowMs);

  pruneMinuteBuckets(nowMs);
  const recent = (minuteBuckets.get(key) ?? []).filter((t) => nowMs - t < MINUTE_WINDOW_MS);
  if (recent.length >= rpmLimit) {
    return {
      ok: false,
      statusCode: 429,
      message: `免费通道请求过于频繁（每分钟最多 ${rpmLimit} 次），请稍后再试。`,
    };
  }

  pruneDailyBuckets(today);
  const existingDaily = dailyBuckets.get(key);
  const currentDailyCount = existingDaily && existingDaily.day === today ? existingDaily.count : 0;
  if (currentDailyCount >= dailyLimit) {
    return {
      ok: false,
      statusCode: 429,
      message: `当前 IP 今日免费通道次数已达上限（${dailyLimit} 次/天），请明天再试或在右上角配置自己的 API Key。`,
    };
  }

  recent.push(nowMs);
  minuteBuckets.set(key, recent);
  dailyBuckets.set(key, { day: today, count: currentDailyCount + 1 });

  return { ok: true };
};
