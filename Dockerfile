# Образ застосунку: Node.js 22 + SQLite, один контейнер. JWT_SECRET задають у налаштуваннях хостингу.

# Збирання: залежності, клієнт Prisma, React-клієнт
FROM node:22.23.5-slim AS build
# OpenSSL потрібен рушію міграцій Prisma; ставимо до npm ci, бо за ним Prisma обирає рушій
RUN apt-get update -y && apt-get install -y --no-install-recommends openssl && rm -rf /var/lib/apt/lists/*
WORKDIR /app
ENV SCARF_ANALYTICS=false
COPY package.json package-lock.json ./
COPY client/package.json client/
COPY server/package.json server/
COPY shared/package.json shared/
RUN npm ci
COPY . .
# .env не потрібен: у production змінні задає контейнер
RUN npm run db:generate -w server && npm run build -w client

# Запуск: лише робочі залежності сервера, від користувача node (uid 1000)
FROM node:22.23.5-slim
RUN apt-get update -y && apt-get install -y --no-install-recommends openssl && rm -rf /var/lib/apt/lists/*
USER node
ENV HOME=/home/node SCARF_ANALYTICS=false CHECKPOINT_DISABLE=1 PRISMA_HIDE_UPDATE_MESSAGE=1
RUN mkdir -p /home/node/app /home/node/data/uploads
WORKDIR /home/node/app
COPY --chown=node:node package.json package-lock.json ./
COPY --chown=node:node client/package.json client/
COPY --chown=node:node server/package.json server/
COPY --chown=node:node shared/package.json shared/
# prisma для міграцій приходить разом із @prisma/client; --version зупинить збирання, якщо його немає
RUN npm ci --omit=dev --workspace server && npx --no-install --workspace server prisma --version && npm cache clean --force
COPY --chown=node:node shared shared
COPY --chown=node:node server server
COPY --chown=node:node --from=build /app/server/generated server/generated
COPY --chown=node:node --from=build /app/client/dist client/dist

# База й завантаження в /home/node/data: без сховища очищуються при перезапуску, дані створюються знову
ENV NODE_ENV=production PORT=7860 DATABASE_URL=file:/home/node/data/cookbook.db \
    UPLOAD_DIR=/home/node/data/uploads COOKIE_SECURE=true TRUST_PROXY=1
EXPOSE 7860
HEALTHCHECK --interval=30s --timeout=5s --start-period=60s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||7860)+'/api/health').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"
# Міграції, початкові дані (лише в порожню базу), сервер
CMD ["sh", "server/scripts/start-space.sh"]
