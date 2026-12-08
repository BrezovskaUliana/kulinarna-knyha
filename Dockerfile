# Образ застосунку: Node.js 22, SQLite у файлі, один контейнер (Hugging Face Spaces, SnapDeploy та інші хостинги Docker).
# Секрет JWT_SECRET в образ не потрапляє: його задають у налаштуваннях хостингу.

# ---------- Збирання: залежності, клієнт Prisma, клієнт React ----------
FROM node:22.23.5-slim AS build
# Prisma запускає рушій міграцій, якому потрібна бібліотека OpenSSL, а в образі slim її немає.
# Ставимо її до npm ci: під час встановлення Prisma за версією OpenSSL обирає, який рушій завантажити
RUN apt-get update -y \
 && apt-get install -y --no-install-recommends openssl \
 && rm -rf /var/lib/apt/lists/*

WORKDIR /app

ENV SCARF_ANALYTICS=false

COPY package.json package-lock.json ./
COPY client/package.json client/
COPY server/package.json server/
COPY shared/package.json shared/
RUN npm ci

COPY . .
# Файл .env не потрібен: у production змінні оточення задає контейнер,
# тому скрипт scripts/setup-env.js (команда npm run build) тут не запускається
RUN npm run db:generate -w server && npm run build -w client

# ---------- Запуск ----------
FROM node:22.23.5-slim

# Prisma запускає рушій міграцій, якому потрібна бібліотека OpenSSL, а в образі slim її немає.
# Ставимо її від root, до USER node і до npm ci: під час встановлення Prisma за версією OpenSSL обирає, який рушій завантажити
RUN apt-get update -y \
 && apt-get install -y --no-install-recommends openssl \
 && rm -rf /var/lib/apt/lists/*

# Hugging Face запускає контейнер від користувача з uid 1000; в образах node це користувач node
USER node
ENV HOME=/home/node
RUN mkdir -p /home/node/app /home/node/data/uploads
WORKDIR /home/node/app

ENV SCARF_ANALYTICS=false \
    CHECKPOINT_DISABLE=1 \
    PRISMA_HIDE_UPDATE_MESSAGE=1

# Лише робочі залежності сервера. Інструмент prisma для міграцій під час старту
# встановлюється разом із @prisma/client (необов'язкова залежність, див. package-lock.json);
# перевірка prisma --version зупиняє збирання, якщо її раптом немає
COPY --chown=node:node package.json package-lock.json ./
COPY --chown=node:node client/package.json client/
COPY --chown=node:node server/package.json server/
COPY --chown=node:node shared/package.json shared/
RUN npm ci --omit=dev --workspace server \
 && npx --no-install --workspace server prisma --version \
 && npm cache clean --force

COPY --chown=node:node shared shared
COPY --chown=node:node server server
# Згенерований клієнт бази і зібраний клієнт беремо зі стадії збирання
COPY --chown=node:node --from=build /app/server/generated server/generated
COPY --chown=node:node --from=build /app/client/dist client/dist

# База і завантажені зображення лежать в окремій папці, яку може змінювати користувач node.
# Без підключеного сховища вона очищується під час перезапуску, і дані створюються знову
ENV NODE_ENV=production \
    PORT=7860 \
    DATABASE_URL=file:/home/node/data/cookbook.db \
    UPLOAD_DIR=/home/node/data/uploads \
    COOKIE_SECURE=true \
    TRUST_PROXY=1

EXPOSE 7860

HEALTHCHECK --interval=30s --timeout=5s --start-period=60s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 7860) + '/api/health').then((r) => process.exit(r.ok ? 0 : 1), () => process.exit(1))"

# Міграції, початкові дані (лише в порожню базу), сервер
CMD ["sh", "server/scripts/start-space.sh"]
