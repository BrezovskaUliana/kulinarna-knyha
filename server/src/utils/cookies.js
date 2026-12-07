import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export const AUTH_COOKIE = 'token';

// Однакові параметри для встановлення і видалення: браузер видалить cookie,
// лише якщо назва, path і прапорці збігаються.
const cookieOptions = {
  // Скрипти сторінки не можуть прочитати токен, тож XSS не вкраде його
  httpOnly: true,
  // Браузер не надсилає cookie з POST-запитами з чужих сайтів (захист від CSRF)
  sameSite: 'lax',
  // Secure лише за HTTPS: Safari/WebKit відхиляє Secure-cookie на http://localhost
  secure: env.cookieSecure,
  path: '/',
};

// Строк життя cookie береться з поля exp самого токена,
// тому cookie і токен перестають діяти одночасно
export function setAuthCookie(res, token) {
  const { exp } = jwt.decode(token);
  res.cookie(AUTH_COOKIE, token, { ...cookieOptions, maxAge: exp * 1000 - Date.now() });
}

export function clearAuthCookie(res) {
  res.clearCookie(AUTH_COOKIE, cookieOptions);
}
