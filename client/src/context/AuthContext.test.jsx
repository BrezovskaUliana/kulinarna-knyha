import { describe, expect, it, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import { useAuth } from '../hooks/useAuth.js';
import { AuthProvider } from './AuthContext.jsx';

const olena = { id: 1, name: 'Олена', email: 'olena@example.com', role: 'USER' };
const json = (status, body) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

describe('AuthProvider', () => {
  it('keeps the user signed in and rejects when the logout request fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url) => {
        if (url === '/api/auth/logout') throw new TypeError('Failed to fetch');
        return json(200, { user: olena });
      }),
    );
    const { result } = renderHook(() => useAuth(), { wrapper: AuthProvider });
    await waitFor(() => expect(result.current.user).toEqual(olena));

    await expect(act(() => result.current.logout())).rejects.toMatchObject({
      code: 'NETWORK_ERROR',
    });
    expect(result.current.user).toEqual(olena);
  });

  it('does not sign the user out when the first session check answers after login', async () => {
    let answerSessionCheck;
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url) => {
        if (url !== '/api/auth/me') return json(200, { user: olena });
        return new Promise((resolve) => {
          answerSessionCheck = () => resolve(json(401, {}));
        });
      }),
    );
    const { result } = renderHook(() => useAuth(), { wrapper: AuthProvider });

    await act(() => result.current.login({ email: olena.email, password: 'secret123' }));
    await act(async () => {
      answerSessionCheck();
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(result.current.user).toEqual(olena);
  });

  it('treats the visitor as a guest when the session check answers without a body', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(null, { status: 200 })),
    );
    const { result } = renderHook(() => useAuth(), { wrapper: AuthProvider });

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.user).toBeNull();
  });
});
