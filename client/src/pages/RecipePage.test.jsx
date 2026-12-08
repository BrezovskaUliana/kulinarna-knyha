import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { ToastProvider } from '../components/ui/Toast.jsx';
import { AuthProvider } from '../context/AuthContext.jsx';
import { FavoritesProvider } from '../context/FavoritesContext.jsx';
import { ShoppingDraftProvider } from '../context/ShoppingDraftContext.jsx';
import RecipePage from './RecipePage.jsx';

const json = (status, body) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

// Рецепт на 4 порції: 400 г буряка (44 ккал на 100 г) і 100 г сметани (120 ккал на 100 г).
// Разом 176 + 120 = 296 ккал, на порцію 74; на 8 порцій — 800 г і 200 г, разом 592 ккал
const line = { group: 'vegetables', unitKind: 'MASS', densityGPerMl: null, gramsPerPiece: null };
const recipe = {
  id: 77,
  slug: 'test-borshch',
  title: 'Тестовий борщ',
  description: 'Борщ для перевірки перерахунку порцій.',
  imageUrl: null,
  imageCredit: null,
  category: { id: 1, name: 'Перші страви', slug: 'pershi-stravy' },
  difficulty: 'MEDIUM',
  totalMinutes: 80,
  servings: 4,
  ratingAvg: 0,
  ratingCount: 0,
  status: 'PUBLISHED',
  author: { id: 2, name: 'Олена' },
  ingredients: [
    {
      ...line,
      id: 1,
      ingredientId: 10,
      name: 'буряк',
      unit: 'g',
      quantity: 400,
      note: null,
      position: 0,
      kcal: 44,
      protein: 1.5,
      fat: 0.1,
      carbs: 8.8,
    },
    {
      ...line,
      id: 2,
      ingredientId: 11,
      name: 'сметана',
      unit: 'g',
      quantity: 100,
      note: null,
      position: 1,
      kcal: 120,
      protein: 3,
      fat: 10,
      carbs: 3,
    },
  ],
  steps: [{ position: 1, text: 'Зваріть буряк до м’якості.' }],
  myRating: null,
  canEdit: false,
};

describe('RecipePage', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url) => {
        if (url === '/api/recipes/test-borshch') return json(200, recipe);
        if (url.startsWith('/api/recipes/77/ratings')) {
          return json(200, { items: [], total: 0, page: 1, limit: 12, pages: 0 });
        }
        return new Response(null, { status: 401 });
      }),
    );
  });

  it('recalculates quantities, calories per serving and the total when servings are raised', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/recipes/test-borshch']}>
        <AuthProvider>
          <ShoppingDraftProvider>
            <ToastProvider>
              <FavoritesProvider>
                <Routes>
                  <Route path="/recipes/:slug" element={<RecipePage />} />
                </Routes>
              </FavoritesProvider>
            </ToastProvider>
          </ShoppingDraftProvider>
        </AuthProvider>
      </MemoryRouter>,
    );
    expect(await screen.findByText('400 г')).toBeInTheDocument();

    const plus = screen.getByRole('button', { name: 'Збільшити кількість порцій' });
    for (let step = 0; step < 4; step += 1) await user.click(plus);

    expect(screen.getByText('800 г')).toBeInTheDocument();
    expect(screen.getByText('74')).toBeInTheDocument();
    // Testing Library зводить нерозривний пробіл у тексті сторінки до звичайного
    expect(screen.getByText('592 ккал')).toBeInTheDocument();
  });
});
