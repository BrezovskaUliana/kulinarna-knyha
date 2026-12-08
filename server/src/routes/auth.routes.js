import { loginSchema, registerSchema } from '@cookbook/shared';
import { Router } from 'express';
import { login, logout, me, register } from '../controllers/auth.controller.js';
import { authLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';

// /auth: register, login, logout, me
const router = Router();

router.post('/register', authLimiter, validate({ body: registerSchema }), register);
router.post('/login', authLimiter, validate({ body: loginSchema }), login);
// Без requireAuth: вийти має змогу і заблокований користувач, і той, чий токен уже недійсний
router.post('/logout', logout);
// Без requireAuth: гостю й тому, чий токен недійсний, — 200 і { user: null }, а не 401, щоб
// перевірка сесії на кожній сторінці не давала помилки в консолі браузера
router.get('/me', me);

export default router;
