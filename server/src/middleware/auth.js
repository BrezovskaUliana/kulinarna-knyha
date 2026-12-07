import { prisma } from '../models/prisma.js';
import { AUTH_COOKIE } from '../utils/cookies.js';
import { AppError, ForbiddenError, UnauthorizedError } from '../utils/errors.js';
import { verifyToken } from '../utils/jwt.js';

// Поля користувача, доступні в req.user; хеш пароля сюди не потрапляє
const userSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  isBlocked: true,
  createdAt: true,
};

// Користувач з бази за токеном із cookie, або null.
// Користувач завантажується на кожен запит, а роль із токена не використовується:
// блокування чи зміна ролі адміністратором діють одразу, а не після закінчення токена.
async function findUserByToken(token) {
  const payload = verifyToken(token);
  if (!payload) {
    return null;
  }
  return prisma.user.findUnique({ where: { id: Number(payload.sub) }, select: userSelect });
}

// Для сторінок, доступних усім: req.user з’являється лише для активного користувача,
// без входу запит просто йде далі.
// Express 5 сам передає помилки з async-функцій в обробник помилок, обгортки не потрібні.
export async function authOptional(req, res, next) {
  const user = await findUserByToken(req.cookies[AUTH_COOKIE]);
  if (user && !user.isBlocked) {
    req.user = user;
  }
  next();
}

// Для дій, які потребують входу: без дійсного токена 401, заблокованому користувачу 403
export async function requireAuth(req, res, next) {
  const user = await findUserByToken(req.cookies[AUTH_COOKIE]);
  if (!user) {
    throw new UnauthorizedError();
  }
  if (user.isBlocked) {
    throw new AppError(403, 'USER_BLOCKED', 'Ваш обліковий запис заблоковано адміністратором');
  }
  req.user = user;
  next();
}

// Перевірка ролі; ставиться після requireAuth:
// router.patch('/:id', requireAuth, requireRole('ADMIN'), handler)
export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      throw new UnauthorizedError();
    }
    if (!roles.includes(req.user.role)) {
      throw new ForbiddenError();
    }
    next();
  };
}
