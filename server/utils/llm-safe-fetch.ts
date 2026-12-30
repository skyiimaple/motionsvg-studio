import http from 'node:http';
import https from 'node:https';
import { createError } from 'h3';
import {
  assertSafeClientBaseUrl,
  createSafeLookup,
  LlmUrlGuardError,
  parseClientBaseUrl,
} from './llm-url-guard';

const REQUEST_TIMEOUT_MS = 150_000;
const MAX_RESPONSE_BYTES = 2 * 1024 * 1024;

export interface ISafeJsonResponse {
  status: number;
  data: unknown;
}

const isRedirectStatus = (status: number): boolean =>
  status === 301 || status === 302 || status === 303 || status === 307 || status === 308;

const readResponseBody = (response: http.IncomingMessage): Promise<string> => {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let total = 0;
    response.on('data', (chunk: Buffer) => {
      total += chunk.length;
      if (total > MAX_RESPONSE_BYTES) {
        response.destroy();
        reject(
          createError({
            statusCode: 502,
            statusMessage: '上游模型响应过大。',
          }),
        );
        return;
      }
      chunks.push(chunk);
    });
    response.on('end', () => {
      resolve(Buffer.concat(chunks).toString('utf8'));
    });
    response.on('error', reject);
  });
};

const requestJson = (
  target: URL,
  headers: Record<string, string>,
  body: string,
  allowPrivateNetwork: boolean,
): Promise<ISafeJsonResponse> => {
  const transport = target.protocol === 'http:' ? http : https;
  const payloadHeaders = {
    ...headers,
    'Content-Length': String(Buffer.byteLength(body)),
  };

  return new Promise((resolve, reject) => {
    const request = transport.request(
      {
        protocol: target.protocol,
        hostname: target.hostname.replace(/^\[|\]$/g, ''),
        port: target.port || (target.protocol === 'http:' ? 80 : 443),
        path: `${target.pathname}${target.search}`,
        method: 'POST',
        headers: payloadHeaders,
        timeout: REQUEST_TIMEOUT_MS,
        lookup: createSafeLookup(allowPrivateNetwork),
        servername: target.hostname.replace(/^\[|\]$/g, ''),
      },
      (response) => {
        const status = response.statusCode ?? 502;
        if (isRedirectStatus(status)) {
          response.resume();
          reject(
            createError({
              statusCode: 400,
              statusMessage: '不允许跟随上游模型接口的重定向。',
            }),
          );
          return;
        }

        readResponseBody(response)
          .then((raw) => {
            if (!raw) {
              resolve({ status, data: {} });
              return;
            }
            try {
              resolve({ status, data: JSON.parse(raw) as unknown });
            } catch {
              reject(
                createError({
                  statusCode: 502,
                  statusMessage: '上游模型返回了非 JSON 响应。',
                }),
              );
            }
          })
          .catch(reject);
      },
    );

    request.on('timeout', () => {
      request.destroy();
      reject(
        createError({
          statusCode: 504,
          statusMessage: '上游模型请求超时。',
        }),
      );
    });
    request.on('error', (error) => {
      if (error instanceof LlmUrlGuardError) {
        reject(
          createError({
            statusCode: 400,
            statusMessage: error.message,
          }),
        );
        return;
      }
      reject(
        createError({
          statusCode: 502,
          statusMessage: '无法连接到上游模型接口。',
        }),
      );
    });
    request.write(body);
    request.end();
  });
};

export const postSafeLlmJson = async (
  rawUrl: string,
  headers: Record<string, string>,
  payload: unknown,
  clientSuppliedUrl: boolean,
): Promise<ISafeJsonResponse> => {
  let target: URL;
  try {
    if (clientSuppliedUrl) {
      target = await assertSafeClientBaseUrl(rawUrl);
    } else {
      target = new URL(rawUrl);
      if (target.protocol !== 'https:' && target.protocol !== 'http:') {
        throw new LlmUrlGuardError('已配置的 API Base URL 无效。');
      }
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'API Base URL is invalid.';
    throw createError({
      statusCode: 400,
      statusMessage: message,
    });
  }

  if (clientSuppliedUrl) {
    parseClientBaseUrl(target.toString());
  }

  return requestJson(target, headers, JSON.stringify(payload), !clientSuppliedUrl);
};
