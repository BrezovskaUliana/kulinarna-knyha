import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { AuthProvider } from '../../context/AuthContext.jsx';
import { FavoritesProvider } from '../../context/FavoritesContext.jsx';
import { ToastProvider } from '../ui/Toast.jsx';
import RecipeCard from './RecipeCard.jsx';

const recipe = {
  id: 7,
  slug: 'ukrainskyi-borshch',
  title: 'Український борщ',
  description: 'Наваристий борщ зі сметаною та пампушками.',
  imageUrl: '/uploads/borshch.jpg',
  imageCredit: null,
  category: { id: 1, name: 'Перші страви', slug: 'pershi-stravy' },
  difficulty: 'MEDIUM',
  prepMinutes: 20,
  cookMinutes: 60,
  totalMinutes: 80,
  servings: 6,
  kcalPerServing: 214.6,
  ratingAvg: 4.6,
  ratingCount: 12,
  status: 'PUBLISHED',
  author: { id: 2, name: 'Автор' },
  createdAt: '2026-12-01T10:00:00.000Z',
};

// Сторінка входу в тесті показує адресу, на яку перейшов застосунок
function LoginAddress() {
  const { pathname, search } = useLocation();
  return <p>{pathname + search}</p>;
}

// Картка з провайдерами застосунку. Сервер відповідає { user: null } на перевірку сесії, тобто
// відвідувач — гість; чекаємо цієї відповіді, щоб обране вже знало, що користувач не увійшов
async function renderCard(overrides = {}, { index, path = '/recipes' } = {}) {
  const view = render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <ToastProvider>
          <FavoritesProvider>
            <Routes>
              <Route
                path="/recipes"
                element={<RecipeCard recipe={{ ...recipe, ...overrides }} index={index} />}
              />
              <Route path="/login" element={<LoginAddress />} />
            </Routes>
          </FavoritesProvider>
        </ToastProvider>
      </AuthProvider>
    </MemoryRouter>,
  );
  await act(() => new Promise((resolve) => setTimeout(resolve, 0)));
  return view;
}

describe('RecipeCard', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Response.json({ user: null })),
    );
  });

  it('links the title to the recipe and shows formatted time, calories and rating', async () => {
    await renderCard();

    expect(screen.getByRole('link', { name: 'Український борщ' })).toHaveAttribute(
      'href',
      '/recipes/ukrainskyi-borshch',
    );
    expect(screen.getByText('1 год 20 хв')).toBeInTheDocument();
    expect(screen.getByText('215 ккал')).toBeInTheDocument();
    expect(screen.getByText('4,6')).toBeInTheDocument();
  });

  it('shows a designed placeholder instead of a photo when there is no image', async () => {
    const { container } = await renderCard({ imageUrl: null });

    expect(screen.getByRole('img', { name: 'Фото страви відсутнє' })).toBeInTheDocument();
    expect(container.querySelector('img')).toBeNull();
  });

  it('loads the reduced copy of the photo when the server has one', async () => {
    const { container } = await renderCard({ thumbUrl: '/uploads/seed/thumbs/borshch.webp' });

    expect(container.querySelector('img')).toHaveAttribute(
      'src',
      '/uploads/seed/thumbs/borshch.webp',
    );
  });

  it('colours cards by their place in the list and starts over after eight', async () => {
    await renderCard({}, { index: 0 });
    await renderCard({}, { index: 1 });
    await renderCard({}, { index: 8 });

    const [first, second, ninth] = screen.getAllByRole('article');
    expect(first).toHaveClass('bg-lemon');
    expect(second).toHaveClass('bg-lime');
    expect(ninth).toHaveClass('bg-lemon');
  });

  it('shows no heart on a recipe that is waiting for moderation', async () => {
    await renderCard({ status: 'PENDING' });

    expect(screen.queryByRole('button', { name: /В обране/ })).not.toBeInTheDocument();
  });

  it('sends a guest who taps the heart to the login page with the way back', async () => {
    const user = userEvent.setup();
    await renderCard({}, { path: '/recipes?q=борщ' });

    await user.click(screen.getByRole('button', { name: 'В обране: «Український борщ»' }));

    expect(
      await screen.findByText('/login?next=%2Frecipes%3Fq%3D%D0%B1%D0%BE%D1%80%D1%89'),
    ).toBeInTheDocument();
    expect(fetch.mock.calls.map(([url]) => url)).toEqual(['/api/auth/me']);
  });
});
