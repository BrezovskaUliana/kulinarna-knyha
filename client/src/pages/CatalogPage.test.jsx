import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { ToastProvider } from '../components/ui/Toast.jsx';
import { AuthProvider } from '../context/AuthContext.jsx';
import { FavoritesProvider } from '../context/FavoritesContext.jsx';
import CatalogPage from './CatalogPage.jsx';

const json = (status, body) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

const categories = [
  { id: 1, name: 'Сніданки', slug: 'snidanky', recipeCount: 3 },
  { id: 2, name: 'Перші страви', slug: 'pershi-stravy', recipeCount: 1 },
];

const recipe = {
  id: 7,
  slug: 'ukrainskyi-borshch',
  title: 'Український борщ',
  imageUrl: null,
  category: { id: 2, name: 'Перші страви', slug: 'pershi-stravy' },
  difficulty: 'MEDIUM',
  totalMinutes: 80,
  kcalPerServing: 214.6,
  ratingAvg: 4.6,
  ratingCount: 12,
  status: 'PUBLISHED',
};

// Поточна адреса сторінки — щоб перевірити, що фільтр потрапив у неї
function LocationProbe() {
  const { search } = useLocation();
  return <output data-testid="location">{search}</output>;
}

const recipeRequests = () =>
  fetch.mock.calls.map(([url]) => url).filter((url) => url.startsWith('/api/recipes'));

describe('CatalogPage', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url) => {
        if (url === '/api/categories') return json(200, categories);
        if (url.startsWith('/api/recipes')) {
          return json(200, { items: [recipe], total: 1, page: 1, limit: 12, pages: 1 });
        }
        return json(401, { error: { status: 401, code: 'UNAUTHORIZED', message: 'Увійдіть' } });
      }),
    );
  });

  it('puts a chosen difficulty into the address and the recipes request', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/recipes']}>
        <AuthProvider>
          <ToastProvider>
            <FavoritesProvider>
              <Routes>
                <Route
                  path="/recipes"
                  element={
                    <>
                      <CatalogPage />
                      <LocationProbe />
                    </>
                  }
                />
              </Routes>
            </FavoritesProvider>
          </ToastProvider>
        </AuthProvider>
      </MemoryRouter>,
    );
    await screen.findByRole('link', { name: 'Український борщ' });

    await user.click(screen.getByRole('button', { name: 'Легко' }));

    expect(screen.getByTestId('location')).toHaveTextContent('difficulty=EASY');
    await waitFor(() => expect(recipeRequests().at(-1)).toContain('difficulty=EASY'));
  });
});
