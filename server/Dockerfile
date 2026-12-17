FROM node:24-bookworm-slim AS dependencies

WORKDIR /app

COPY package.json package-lock.json ./

RUN npm ci --omit=dev


FROM node:24-bookworm-slim AS runtime

WORKDIR /app

ENV NODE_ENV=production

COPY --from=dependencies \
  /app/node_modules ./node_modules

COPY --chown=node:node \
  package.json package-lock.json ./

COPY --chown=node:node src ./src

USER node

EXPOSE 8138

CMD ["node", "src/server.js"]