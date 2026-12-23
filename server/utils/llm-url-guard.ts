import { BlockList, isIP } from 'node:net';
import { lookup } from 'node:dns/promises';
import type { LookupAddress, LookupOptions } from 'node:dns';

const BLOCKED_HOST_SUFFIXES = ['.localhost', '.local', '.internal', '.lan', '.home', '.corp'];
const BLOCKED_HOSTS = new Set([
  'localhost',
  'metadata',
  'metadata.google.internal',
  'metadata.goog',
  'kubernetes',
  'kubernetes.default',
  'kubernetes.default.svc',
]);

const blockedAddresses = new BlockList();
blockedAddresses.addSubnet('0.0.0.0', 8, 'ipv4');
blockedAddresses.addSubnet('10.0.0.0', 8, 'ipv4');
blockedAddresses.addSubnet('100.64.0.0', 10, 'ipv4');
blockedAddresses.addSubnet('127.0.0.0', 8, 'ipv4');
blockedAddresses.addSubnet('169.254.0.0', 16, 'ipv4');
blockedAddresses.addSubnet('172.16.0.0', 12, 'ipv4');
blockedAddresses.addSubnet('192.0.0.0', 24, 'ipv4');
blockedAddresses.addSubnet('192.0.2.0', 24, 'ipv4');
blockedAddresses.addSubnet('192.168.0.0', 16, 'ipv4');
blockedAddresses.addSubnet('198.18.0.0', 15, 'ipv4');
blockedAddresses.addSubnet('198.51.100.0', 24, 'ipv4');
blockedAddresses.addSubnet('203.0.113.0', 24, 'ipv4');
blockedAddresses.addSubnet('224.0.0.0', 4, 'ipv4');
blockedAddresses.addSubnet('240.0.0.0', 4, 'ipv4');
blockedAddresses.addAddress('255.255.255.255', 'ipv4');
blockedAddresses.addAddress('::', 'ipv6');
blockedAddresses.addAddress('::1', 'ipv6');
blockedAddresses.addSubnet('fc00::', 7, 'ipv6');
blockedAddresses.addSubnet('fe80::', 10, 'ipv6');
blockedAddresses.addSubnet('ff00::', 8, 'ipv6');
blockedAddresses.addSubnet('2001:db8::', 32, 'ipv6');

export class LlmUrlGuardError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'LlmUrlGuardError';
  }
}

export const stripIpBrackets = (hostname: string): string => {
  if (hostname.startsWith('[') && hostname.endsWith(']')) {
    return hostname.slice(1, -1);
  }
  return hostname;
};

const ipv4FromMappedIpv6 = (ip: string): string | null => {
  const normalized = ip.toLowerCase();
  if (normalized.startsWith('::ffff:')) {
    const mapped = normalized.slice('::ffff:'.length);
    if (isIP(mapped) === 4) {
      return mapped;
    }
    const parts = mapped.split(':');
    if (parts.length === 2) {
      const high = Number.parseInt(parts[0] ?? '', 16);
      const low = Number.parseInt(parts[1] ?? '', 16);
      if (Number.isFinite(high) && Number.isFinite(low)) {
        return `${(high >> 8) & 255}.${high & 255}.${(low >> 8) & 255}.${low & 255}`;
      }
    }
  }
  return null;
};

export const isBlockedIpAddress = (address: string): boolean => {
  const ip = stripIpBrackets(address.trim().toLowerCase());
  const mappedIpv4 = ipv4FromMappedIpv6(ip);
  if (mappedIpv4) {
    return isBlockedIpAddress(mappedIpv4);
  }

  const family = isIP(ip);
  if (family === 4) {
    return blockedAddresses.check(ip, 'ipv4');
  }
  if (family === 6) {
    return blockedAddresses.check(ip, 'ipv6');
  }
  return true;
};

const isBlockedHostname = (hostname: string): boolean => {
  const host = stripIpBrackets(hostname.trim().toLowerCase()).replace(/\.$/, '');
  if (!host) {
    return true;
  }
  if (BLOCKED_HOSTS.has(host)) {
    return true;
  }
  return BLOCKED_HOST_SUFFIXES.some((suffix) => host.endsWith(suffix));
};

export const parseClientBaseUrl = (rawUrl: string): URL => {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    throw new LlmUrlGuardError('自定义接口需要填写 API Base URL。');
  }
  if (trimmed.length > 2048) {
    throw new LlmUrlGuardError('API Base URL 过长。');
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new LlmUrlGuardError('API Base URL 无效。');
  }

  if (parsed.protocol !== 'https:') {
    throw new LlmUrlGuardError('自定义 API Base URL 必须使用 HTTPS。');
  }
  if (parsed.username || parsed.password) {
    throw new LlmUrlGuardError('API Base URL 不能包含账号或密码。');
  }
  if (!parsed.hostname) {
    throw new LlmUrlGuardError('API Base URL 缺少主机名。');
  }
  if (isBlockedHostname(parsed.hostname)) {
    throw new LlmUrlGuardError('API Base URL 主机名不被允许。');
  }

  const literalIp = stripIpBrackets(parsed.hostname);
  if (isIP(literalIp) && isBlockedIpAddress(literalIp)) {
    throw new LlmUrlGuardError('API Base URL 不能指向内网或本机地址。');
  }

  return parsed;
};

export const resolvePublicAddresses = async (hostname: string): Promise<LookupAddress[]> => {
  const host = stripIpBrackets(hostname);
  if (isIP(host)) {
    if (isBlockedIpAddress(host)) {
      throw new LlmUrlGuardError('API Base URL 不能指向内网或本机地址。');
    }
    return [{ address: host, family: isIP(host) === 6 ? 6 : 4 }];
  }

  let addresses: LookupAddress[];
  try {
    addresses = await lookup(host, { all: true, verbatim: true });
  } catch {
    throw new LlmUrlGuardError('无法解析 API Base URL 主机名。');
  }

  if (addresses.length === 0) {
    throw new LlmUrlGuardError('无法解析 API Base URL 主机名。');
  }
  if (addresses.some((entry) => isBlockedIpAddress(entry.address))) {
    throw new LlmUrlGuardError('API Base URL 不能指向内网或本机地址。');
  }
  return addresses;
};

export const assertSafeClientBaseUrl = async (rawUrl: string): Promise<URL> => {
  const parsed = parseClientBaseUrl(rawUrl);
  await resolvePublicAddresses(parsed.hostname);
  return parsed;
};

export const createSafeLookup = (
  allowPrivateNetwork: boolean,
): ((
  hostname: string,
  options: LookupOptions,
  callback: (
    err: NodeJS.ErrnoException | null,
    address: string | LookupAddress[],
    family?: number,
  ) => void,
) => void) => {
  return (hostname, options, callback) => {
    lookup(hostname, { all: true, verbatim: true })
      .then((addresses) => {
        if (addresses.length === 0) {
          callback(new LlmUrlGuardError('无法解析 API Base URL 主机名。'), '', 4);
          return;
        }
        if (!allowPrivateNetwork && addresses.some((entry) => isBlockedIpAddress(entry.address))) {
          callback(new LlmUrlGuardError('API Base URL 不能指向内网或本机地址。'), '', 4);
          return;
        }
        if (options.all) {
          callback(null, addresses);
          return;
        }
        const first = addresses[0];
        callback(null, first?.address ?? '', first?.family ?? 4);
      })
      .catch(() => {
        callback(new LlmUrlGuardError('无法解析 API Base URL 主机名。'), '', 4);
      });
  };
};
