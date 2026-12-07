// Поля користувача, які безпечно віддавати клієнту; хеш пароля сюди ніколи не потрапляє
export const publicUserSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  isBlocked: true,
  createdAt: true,
};

export function toPublicUser(user) {
  const { id, name, email, role, isBlocked, createdAt } = user;
  return { id, name, email, role, isBlocked, createdAt };
}
