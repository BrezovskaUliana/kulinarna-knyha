#!/bin/sh
# Запуск у контейнері: міграції, початкові дані для порожньої бази, сервер.
# Окремий скрипт потрібен, щоб сервер був основним процесом контейнера (exec)
# і отримував сигнал зупинки від Docker.
set -e
cd "$(dirname "$0")/.."

npx --no-install prisma migrate deploy
node prisma/seed.js --if-empty
exec node src/index.js
