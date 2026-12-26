# syntax=docker/dockerfile:1

FROM node:26-alpine AS builder
WORKDIR /app

RUN corepack enable && corepack prepare pnpm@10.33.3 --activate

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

COPY . .
RUN pnpm build

FROM node:26-alpine AS runtime
WORKDIR /app

ARG REVISION=dev

ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=3100 \
    NITRO_HOST=0.0.0.0 \
    NITRO_PORT=3100

COPY --from=builder --chown=node:node /app/.output ./output
RUN printf '%s\n' "$REVISION" > /app/REVISION && chown node:node /app/REVISION

USER node
EXPOSE 3100

CMD ["node", "output/server/index.mjs"]
