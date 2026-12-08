import { lazy } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { AuthProvider } from '../../context/AuthContext.jsx';
import { FavoritesProvider } from '../../context/FavoritesContext.jsx';
import { ShoppingDraftProvider } from '../../context/ShoppingDraftContext.jsx';
import { ToastProvider } from '../ui/Toast.jsx';
import Layout from './Layout.jsx';
import UserMenu from './UserMenu.jsx';

describe('Layout', () => {
  it('keeps the header and shows an error message when the page code fails to load', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(null, { status: 401 })),
    );
    vi.stubGlobal('scrollTo', vi.fn());
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const BrokenPage = lazy(() => Promise.reject(new TypeError('Failed to fetch module')));

    render(
      <MemoryRouter initialEntries={['/recipes']}>
        <AuthProvider>
          <ShoppingDraftProvider>
            <ToastProvider>
              <FavoritesProvider>
                <Routes>
                  <Route element={<Layout />}>
                    <Route path="recipes" element={<BrokenPage />} />
                  </Route>
                </Routes>
              </FavoritesProvider>
            </ToastProvider>
          </ShoppingDraftProvider>
        </AuthProvider>
      </MemoryRouter>,
    );

    expect(
      await screen.findByRole('heading', { name: 'Не вдалося відкрити сторінку' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('banner')).toBeInTheDocument();
  });

  it('keeps the current page on screen until the next page code arrives', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(null, { status: 401 })),
    );
    vi.stubGlobal('scrollTo', vi.fn());
    let deliverCatalog;
    const CatalogPage = lazy(() => new Promise((resolve) => (deliverCatalog = resolve)));

    render(
      <MemoryRouter initialEntries={['/']}>
        <AuthProvider>
          <ShoppingDraftProvider>
            <ToastProvider>
              <FavoritesProvider>
                <Routes>
                  <Route element={<Layout />}>
                    <Route index element={<h1>Головна</h1>} />
                    <Route path="recipes" element={<CatalogPage />} />
                  </Route>
                </Routes>
              </FavoritesProvider>
            </ToastProvider>
          </ShoppingDraftProvider>
        </AuthProvider>
      </MemoryRouter>,
    );
    const header = within(screen.getByRole('banner'));
    await act(async () => fireEvent.click(header.getByRole('link', { name: 'Каталог' })));

    expect(screen.getByRole('heading', { name: 'Головна' })).toBeInTheDocument();
    expect(screen.queryByText('Завантаження сторінки…')).not.toBeInTheDocument();

    await act(async () => deliverCatalog({ default: () => <h1>Каталог рецептів</h1> }));
    expect(screen.getByRole('heading', { name: 'Каталог рецептів' })).toBeInTheDocument();
  });
});

describe('UserMenu', () => {
  it('starts the button name with the name shown on the button', () => {
    const olia = { id: 1, name: 'Оля', email: 'olia@example.com', role: 'USER' };
    render(<UserMenu user={olia} onLogout={() => {}} />, { wrapper: MemoryRouter });

    expect(screen.getByRole('button', { name: 'Оля, меню користувача' })).toBeInTheDocument();
  });
});
