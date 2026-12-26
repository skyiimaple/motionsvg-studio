# Minimal runtime image for server-side builds from verified release artifacts.
# Installed on the server at /srv/motionsvg-studio/Dockerfile (admin-managed).
FROM node:26-alpine

WORKDIR /app

ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=3100 \
    NITRO_HOST=0.0.0.0 \
    NITRO_PORT=3100

COPY --chown=node:node output ./output
COPY --chown=node:node REVISION ./REVISION

USER node
EXPOSE 3100

CMD ["node", "output/server/index.mjs"]
