import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

// Токен підписується одним алгоритмом, і лише його приймає перевірка:
// токен з іншим алгоритмом у заголовку (наприклад, "none") буде відхилено
const ALGORITHM = 'HS256';

// У токені лише id користувача (sub — за стандартом JWT рядок) і роль.
// Строк дії записується в поле exp.
export function signToken(user) {
  return jwt.sign({ sub: String(user.id), role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
    algorithm: ALGORITHM,
  });
}

// Вміст токена, якщо підпис правильний і строк не минув; інакше null
export function verifyToken(token) {
  if (!token) {
    return null;
  }
  try {
    return jwt.verify(token, env.jwtSecret, { algorithms: [ALGORITHM] });
  } catch {
    return null;
  }
}
