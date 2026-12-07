import { toPublicUser } from '../models/user.model.js';
import * as authService from '../services/auth.service.js';
import { clearAuthCookie, setAuthCookie } from '../utils/cookies.js';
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

export function me(req, res) {
  res.json({ user: toPublicUser(req.user) });
}
