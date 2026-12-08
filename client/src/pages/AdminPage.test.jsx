import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import ProtectedRoute from '../components/ProtectedRoute.jsx';
import { ToastProvider } from '../components/ui/Toast.jsx';
import { AuthProvider } from '../context/AuthContext.jsx';
import AdminPage from './AdminPage.jsx';

const admin = { id: 1, name: 'Олена Коваленко', email: 'olena@example.com', role: 'ADMIN' };

const pendingRecipe = {
  id: 31,
  slug: 'varenyky-z-vyshniamy',
  title: 'Вареники з вишнями',
  status: 'PENDING',
  rejectReason: null,
  imageUrl: null,
  author: { id: 5, name: 'Андрій Мельник' },
  category: { id: 8, name: 'Десерти' },
  createdAt: '2026-12-05T09:00:00.000Z',
  updatedAt: '2026-12-06T12:30:00.000Z',
};

// Відповіді сервера за адресою запиту: сесія адміністратора, статистика й черга модерації
function serverResponse(url) {
  if (url === '/api/auth/me') return Response.json({ user: admin });
  if (url === '/api/admin/stats') {
    return Response.json({
      users: 12,
      admins: 1,
      blockedUsers: 0,
      recipes: { PUBLISHED: 14, PENDING: 1, REJECTED: 2 },
      ratings: 40,
      ingredients: 120,
      categories: 9,
    });
  }
  if (url.startsWith('/api/admin/recipes?')) {
    return Response.json({ items: [pendingRecipe], total: 1, page: 1, limit: 12, pages: 1 });
  }
  return new Response(null, { status: 404 });
}

function renderAdminPage() {
  render(
    <MemoryRouter initialEntries={['/admin']}>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            <Route
              path="/admin"
              element={
                <ProtectedRoute roles={['ADMIN']}>
                  <AdminPage />
                </ProtectedRoute>
              }
            />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe('AdminPage', () => {
  it('lists a recipe awaiting moderation and does not reject it without a reason', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url) => serverResponse(url)),
    );
    const user = userEvent.setup();
    renderAdminPage();

    const row = await screen.findByRole('row', { name: /Вареники з вишнями/ });
    expect(within(row).getByText('На модерації')).toBeInTheDocument();
    await user.click(within(row).getByRole('button', { name: 'Відхилити' }));

    const dialog = screen.getByRole('dialog', { name: 'Відхилити рецепт?' });
    await user.click(within(dialog).getByRole('button', { name: 'Відхилити' }));

    expect(await within(dialog).findByText('Вкажіть причину відхилення')).toBeInTheDocument();
    expect(fetch.mock.calls.filter(([, init]) => init?.method === 'PATCH')).toEqual([]);
  });

  it('moves keyboard focus to the next recipe row after publishing, so Enter does not publish it', async () => {
    const nextRecipe = { ...pendingRecipe, id: 32, slug: 'borshch', title: 'Борщ з квасолею' };
    let published = false;
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url, init) => {
        if (url === '/api/admin/recipes/31/status' && init?.method === 'PATCH') {
          published = true;
          return Response.json({ ...pendingRecipe, status: 'PUBLISHED' });
        }
        if (url.startsWith('/api/admin/recipes?')) {
          const items = published ? [nextRecipe] : [pendingRecipe, nextRecipe];
          return Response.json({ items, total: items.length, page: 1, limit: 12, pages: 1 });
        }
        return serverResponse(url);
      }),
    );
    const user = userEvent.setup();
    renderAdminPage();

    const row = await screen.findByRole('row', { name: /Вареники з вишнями/ });
    within(row).getByRole('button', { name: 'Опублікувати' }).focus();
    await user.keyboard('{Enter}');

    await waitFor(() => expect(screen.queryByRole('row', { name: /Вареники/ })).toBeNull());
    expect(document.activeElement).toBe(screen.getByRole('row', { name: /Борщ з квасолею/ }));
    await user.keyboard('{Enter}');
    expect(fetch.mock.calls.filter(([, init]) => init?.method === 'PATCH')).toHaveLength(1);
  });
});
