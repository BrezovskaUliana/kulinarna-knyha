import { Router } from 'express';
import { prisma } from '../models/prisma.js';

const router = Router();

// GET /api/health: перевіряє, що сервер працює і база відповідає на запит до справжньої
// таблиці; база без міграцій (без таблиць) теж дає помилку
router.get('/', async (req, res) => {
  const uptime = Math.round(process.uptime());
  try {
    await prisma.user.findFirst({ select: { id: true } });
    res.json({ status: 'ok', db: 'ok', uptime });
  } catch (error) {
    console.error('Health check: помилка бази даних', error);
    res.status(503).json({ status: 'error', db: 'error', uptime });
  }
});

export default router;
