import { compare, hash } from 'bcryptjs';

// Складність хешування: чим більше, тим довше перебирати паролі
const SALT_ROUNDS = 10;

// У базі зберігається не пароль, а повільний хеш із випадковою сіллю: навіть
// після витоку бази пароль не прочитати, а однакові паролі дають різні хеші.
export async function hashPassword(password) {
  return hash(password, SALT_ROUNDS);
}

export async function verifyPassword(password, passwordHash) {
  return compare(password, passwordHash);
}
