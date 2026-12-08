import { ROLES } from '@cookbook/shared';
import { Prisma } from '../../generated/prisma/client.ts';
import { prisma } from '../models/prisma.js';
import { publicUserSelect, toPublicUser } from '../models/user.model.js';
import { AppError } from '../utils/errors.js';
import { verifyToken } from '../utils/jwt.js';
import { hashPassword, verifyPassword } from '../utils/password.js';

// Хеш bcrypt (складність 10) випадкового пароля, якого немає в жодного користувача.
// Для невідомої пошти пароль перевіряється з ним, тож відповідь триває стільки ж,
// як для зареєстрованої, і за часом не вгадати, чи є така пошта в базі.
const DUMMY_PASSWORD_HASH = '$2b$10$yh3rKnD0bWUmCPVeXK0dJ..j59CliTXHIRgs.tPWagUu3mMw6FmrG';

// Новий користувач завжди отримує роль USER: роль у тілі запиту не приймається
export async function registerUser({ name, email, password }) {
  try {
    return await prisma.user.create({
      data: { name, email, passwordHash: await hashPassword(password), role: ROLES.USER },
      select: publicUserSelect,
    });
  } catch (error) {
    // Пошта унікальна в базі (P2002 — порушено унікальність); так спрацьовує
    // і для двох одночасних реєстрацій з однією поштою
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      throw new AppError(409, 'EMAIL_TAKEN', 'Користувач з такою поштою вже зареєстрований');
    }
    throw error;
  }
}

// Невідома пошта і неправильний пароль дають однакову відповідь, щоб за нею не можна було
// перевірити, чи зареєстрована пошта. Про блокування повідомляємо лише після правильного пароля.
export async function loginUser({ email, password }) {
  const user = await prisma.user.findUnique({ where: { email } });
  const passwordMatches = await verifyPassword(password, user?.passwordHash ?? DUMMY_PASSWORD_HASH);
  if (!user || !passwordMatches) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Неправильна пошта або пароль');
  }
  if (user.isBlocked) {
    throw new AppError(403, 'USER_BLOCKED', 'Ваш обліковий запис заблоковано адміністратором');
  }
  return toPublicUser(user);
}

// Користувач сесії за токеном із cookie. null — без токена, з недійсним чи простроченим токеном
// або коли користувача вже немає в базі; заблокованому — 403, як і на захищених маршрутах
export async function getSessionUser(token) {
  const payload = verifyToken(token);
  if (!payload) {
    return null;
  }
  const user = await prisma.user.findUnique({
    where: { id: Number(payload.sub) },
    select: publicUserSelect,
  });
  if (user?.isBlocked) {
    throw new AppError(403, 'USER_BLOCKED', 'Ваш обліковий запис заблоковано адміністратором');
  }
  return user;
}
