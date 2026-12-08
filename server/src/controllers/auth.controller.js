import { toPublicUser } from '../models/user.model.js';
import * as authService from '../services/auth.service.js';
import { AUTH_COOKIE, clearAuthCookie, setAuthCookie } from '../utils/cookies.js';
import { signToken } from '../utils/jwt.js';

export async function register(req, res) {
  const user = await authService.registerUser(req.validated.body);
  setAuthCookie(res, signToken(user));
  res.status(201).json({ user });
}

export async function login(req, res) {
  const user = await authService.loginUser(req.validated.body);
  setAuthCookie(res, signToken(user));
  res.json({ user });
}

export function logout(req, res) {
  clearAuthCookie(res);
  res.status(204).end();
}

// Гість отримує { user: null }; недійсну cookie (підробка, строк минув, користувача видалено)
// заодно прибираємо, щоб браузер більше її не надсилав
export async function me(req, res) {
  const token = req.cookies[AUTH_COOKIE];
  const user = await authService.getSessionUser(token);
  if (!user && token) {
    clearAuthCookie(res);
  }
  res.json({ user: user ? toPublicUser(user) : null });
}
