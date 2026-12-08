import { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as authApi from '../services/auth.js';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const initialCheck = useRef(null);

  // Перша перевірка сесії: гостю сервер відповідає { user: null }, і будь-яка помилка (401, немає
  // мережі) теж означає гостя. `catch` стоїть окремо, щоб перехопити й збій у самому `then`
  // (наприклад, відповідь без тіла, де `body` — null)
  useEffect(() => {
    const controller = new AbortController();
    initialCheck.current = controller;
    authApi
      .getMe({ signal: controller.signal })
      .then((body) => body.user)
      .catch(() => null)
      .then((currentUser) => {
        if (controller.signal.aborted) return;
        setUser(currentUser);
        setLoading(false);
      });
    return () => controller.abort();
  }, []);

  // Відповідь на вхід, реєстрацію чи вихід свіжіша за першу перевірку сесії. Скасовуємо перевірку,
  // щоб її запізніла відповідь не перезаписала користувача
  const setSessionUser = useCallback((nextUser) => {
    initialCheck.current?.abort();
    setUser(nextUser);
    setLoading(false);
  }, []);

  const refresh = useCallback(async () => {
    try {
      const body = await authApi.getMe();
      setUser(body.user);
      return body.user;
    } catch {
      setUser(null);
      return null;
    }
  }, []);

  const login = useCallback(
    async (credentials) => {
      const body = await authApi.login(credentials);
      setSessionUser(body.user);
      return body.user;
    },
    [setSessionUser],
  );

  const register = useCallback(
    async (data) => {
      const body = await authApi.register(data);
      setSessionUser(body.user);
      return body.user;
    },
    [setSessionUser],
  );

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch (error) {
      // 401 — сесії на сервері вже немає, тож користувач однаково вийшов. Інша помилка (немає мережі,
      // збій сервера) означає, що кука досі дійсна: лишаємо користувача і передаємо помилку далі
      if (error.status !== 401) throw error;
    }
    setSessionUser(null);
  }, [setSessionUser]);

  const value = useMemo(
    () => ({ user, loading, login, register, logout, refresh }),
    [user, loading, login, register, logout, refresh],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}
