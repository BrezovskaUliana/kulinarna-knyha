import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { ToastProvider } from '../components/ui/Toast.jsx';
import { AuthProvider } from '../context/AuthContext.jsx';
import { FavoritesProvider } from '../context/FavoritesContext.jsx';
import WhatToCookPage from './WhatToCookPage.jsx';

const deruny = {
  id: 3,
  slug: 'deruny',
  title: 'Деруни',
  imageUrl: null,
  category: { id: 1, name: 'Основні страви', slug: 'osnovni-stravy' },
  difficulty: 'EASY',
  totalMinutes: 50,
  servings: 4,
  kcalPerServing: 310,
  ratingAvg: 4.8,
  ratingCount: 9,
  status: 'PUBLISHED',
};

const json = (status, body) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

// Сервер: відвідувач — гість; у довіднику є яйця (1) і картопля (2); деруни мають ще й борошно
function stubServer() {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url) => {
      const { pathname } = new URL(url, 'http://localhost');
      if (pathname === '/api/auth/me') return new Response(null, { status: 401 });
      if (pathname === '/api/ingredients') {
        return json(200, {
          items: [
            { id: 1, name: 'яйця курячі', group: 'dairy_eggs' },
            { id: 2, name: 'картопля', group: 'vegetables' },
          ],
        });
      }
      if (pathname === '/api/recipes/what-to-cook') {
        return json(200, [
          {
            recipe: deruny,
            coverage: 2 / 3,
            matched: [
              { id: 1, name: 'яйця курячі' },
              { id: 2, name: 'картопля' },
            ],
            missing: [{ id: 7, name: 'борошно пшеничне' }],
          },
        ]);
      }
      return json(404, { error: { status: 404, message: 'Не знайдено' } });
    }),
  );
}

describe('WhatToCookPage', () => {
  it('asks for dishes from the products in the address and shows how many are at home', async () => {
    stubServer();
    render(
      <MemoryRouter initialEntries={['/what-to-cook?have=1,2']}>
        <AuthProvider>
          <ToastProvider>
            <FavoritesProvider>
              <Routes>
                <Route path="/what-to-cook" element={<WhatToCookPage />} />
              </Routes>
            </FavoritesProvider>
          </ToastProvider>
        </AuthProvider>
      </MemoryRouter>,
    );

    // Деруни є і в рядку «Найкращий збіг», і в сітці всіх страв; перевіряємо картку в сітці
    const results = within(
      await screen.findByRole('region', { name: 'Усі страви під твій набір' }),
    );
    expect(await results.findByRole('link', { name: 'Деруни' })).toHaveAttribute(
      'href',
      '/recipes/deruny',
    );
    const query = fetch.mock.calls
      .map(([url]) => new URL(url, 'http://localhost'))
      .find((url) => url.pathname === '/api/recipes/what-to-cook').searchParams;
    expect(query.get('have')).toBe('1,2');
    expect(query.get('minCoverage')).toBe('0.5');
    expect(
      results.getByText((_, element) => element.textContent === 'є 2 з 3 інгредієнтів'),
    ).toBeInTheDocument();
    expect(results.getByRole('meter', { name: 'Є інгредієнтів для «Деруни»' })).toHaveAttribute(
      'aria-valuenow',
      '67',
    );
    expect(results.getByText('борошно пшеничне')).toBeInTheDocument();
  });
});
