import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import express from 'express';
import { env } from './config/env.js';

const app = express();

app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});

// Будь-який інший шлях /api — помилка 404 у форматі JSON
app.use('/api', (req, res) => {
  res.status(404).json({
    error: { status: 404, code: 'NOT_FOUND', message: 'Ресурс не знайдено' },
  });
});

// Зібраний клієнт віддається самим сервером; невідомі адреси ведуть на index.html
const clientDist = fileURLToPath(new URL('../../client/dist', import.meta.url));
if (existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('/{*splat}', (req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

app.listen(env.port, (error) => {
  if (error) throw error;
  console.log(`Сервер: http://localhost:${env.port} (режим ${env.nodeEnv})`);
});
