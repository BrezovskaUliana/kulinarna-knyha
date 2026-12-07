// Клієнт Prisma для всього сервера. Модуль виконується лише раз,
// тому кожен імпорт отримує той самий об’єкт prisma.
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import { PrismaClient } from '../../generated/prisma/client.ts';
import { env } from '../config/env.js';

// Запити йдуть через драйвер better-sqlite3 до файлу бази з env.js
const adapter = new PrismaBetterSqlite3({ url: env.databaseUrl });

export const prisma = new PrismaClient({ adapter });
