import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { ToastProvider } from '../components/ui/Toast.jsx';
import { AuthProvider } from '../context/AuthContext.jsx';
import LoginPage from './LoginPage.jsx';

const json = (status, body) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

describe('LoginPage', () => {
  it('checks the email before sending and shows rejected credentials as a form error', async () => {
    const fetchMock = vi.fn(async (url) => {
      if (url === '/api/auth/login') {
        return json(401, {
          error: { status: 401, code: 'INVALID_CREDENTIALS', message: 'Помилка автентифікації' },
        });
      }
      return json(401, { error: { status: 401, code: 'UNAUTHORIZED', message: 'Увійдіть' } });
    });
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/login']}>
        <AuthProvider>
          <ToastProvider>
            <LoginPage />
          </ToastProvider>
        </AuthProvider>
      </MemoryRouter>,
    );

    const email = await screen.findByRole('textbox', { name: 'Електронна пошта' });
    await user.type(email, 'not-an-email');
    await user.type(screen.getByLabelText(/^Пароль/), 'secret123');
    await user.click(screen.getByRole('button', { name: 'Увійти' }));

    expect(await screen.findByText('Неправильна адреса електронної пошти')).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalledWith('/api/auth/login', expect.anything());

    await user.clear(email);
    await user.type(email, 'olena@example.com');
    await user.click(screen.getByRole('button', { name: 'Увійти' }));

    const form = screen.getByRole('form', { name: 'Вхід' });
    await waitFor(() =>
      expect(within(form).getByRole('alert')).toHaveTextContent('Неправильна пошта або пароль'),
    );
  });
});
