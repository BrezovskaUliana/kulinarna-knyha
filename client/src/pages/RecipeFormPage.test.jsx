import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import ProtectedRoute from '../components/ProtectedRoute.jsx';
import { ToastProvider } from '../components/ui/Toast.jsx';
import { AuthProvider } from '../context/AuthContext.jsx';
import RecipeFormPage from './RecipeFormPage.jsx';

const author = { id: 4, name: 'Оля Бондар', email: 'olia@example.com', role: 'USER' };
const breakfasts = { id: 1, name: 'Сніданки', slug: 'snidanky', sortOrder: 1, recipeCount: 6 };
const cottageCheese = { id: 12, name: 'Сир кисломолочний', group: 'dairy_eggs', unitKind: 'MASS' };

const postCalls = () => fetch.mock.calls.filter(([, init]) => init?.method === 'POST');

// Сервер: користувач увійшов, є категорія й продукт для пошуку; POST /api/recipes відповідає save
function stubServer(save) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url, init) => {
      if (url === '/api/auth/me') return Response.json({ user: author });
      if (url === '/api/categories') return Response.json([breakfasts]);
      if (url.startsWith('/api/ingredients?')) {
        return Response.json({ items: [cottageCheese], total: 1, page: 1, limit: 8, pages: 1 });
      }
      if (url === '/api/recipes' && init?.method === 'POST') return save();
      return new Response(null, { status: 404 });
    }),
  );
}

function renderNewRecipe() {
  render(
    <MemoryRouter initialEntries={['/recipes/new']}>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            <Route
              path="/recipes/new"
              element={
                <ProtectedRoute>
                  <RecipeFormPage />
                </ProtectedRoute>
              }
            />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe('RecipeFormPage', () => {
  it('marks an empty title and sends nothing to the server', async () => {
    stubServer();
    const user = userEvent.setup();
    renderNewRecipe();

    await user.click(await screen.findByRole('button', { name: 'Надіслати на модерацію' }));

    const title = screen.getByRole('textbox', { name: 'Назва' });
    await waitFor(() => expect(title).toHaveAccessibleDescription('Заповніть поле'));
    expect(postCalls()).toEqual([]);
  });

  it('puts the server complaint about an ingredient into its row', async () => {
    stubServer(() =>
      Response.json(
        {
          error: {
            status: 422,
            code: 'VALIDATION_ERROR',
            message: 'Перевірте правильність заповнення полів',
            details: [
              {
                path: 'ingredients.0.ingredientId',
                message: 'Такого інгредієнта немає в довіднику',
              },
            ],
          },
        },
        { status: 422 },
      ),
    );
    const user = userEvent.setup();
    renderNewRecipe();

    await user.type(await screen.findByRole('textbox', { name: 'Назва' }), 'Сирники');
    await user.selectOptions(screen.getByRole('combobox', { name: 'Категорія' }), 'Сніданки');
    await user.click(screen.getByRole('radio', { name: 'Легко' }));
    await user.type(screen.getByRole('spinbutton', { name: 'Підготовка, хвилин' }), '10');
    await user.type(screen.getByRole('spinbutton', { name: 'Приготування, хвилин' }), '15');
    const list = screen.getByRole('list', { name: 'Список інгредієнтів' });
    const [row] = within(list).getAllByRole('listitem');
    await user.type(within(row).getByRole('combobox', { name: 'Інгредієнт 1' }), 'сир');
    await user.click(await within(row).findByText('Сир кисломолочний'));
    await user.type(within(row).getByRole('spinbutton', { name: 'Кількість, рядок 1' }), '500');
    await user.type(screen.getByRole('textbox', { name: 'Крок 1' }), 'Розімніть сир виделкою');
    await user.click(screen.getByRole('button', { name: 'Надіслати на модерацію' }));

    expect(
      await within(row).findByText('Такого інгредієнта немає в довіднику'),
    ).toBeInTheDocument();
    // Назва й група продукту лише для показу: на сервер іде рядок за схемою
    const [[, request]] = postCalls();
    expect(JSON.parse(request.body).ingredients).toEqual([
      { ingredientId: 12, quantity: 500, unit: 'g' },
    ]);
  });

  it('keeps the text typed in a product search when the row above is removed', async () => {
    stubServer();
    const user = userEvent.setup();
    renderNewRecipe();

    const list = await screen.findByRole('list', { name: 'Список інгредієнтів' });
    const rows = () => within(list).getAllByRole('listitem');
    const search = (row) => within(row).getByRole('combobox', { name: /^Інгредієнт/ });
    await user.type(search(rows()[0]), 'сир');
    await user.click(await within(rows()[0]).findByText('Сир кисломолочний'));
    await user.click(screen.getByRole('button', { name: 'Додати інгредієнт' }));
    await user.type(search(rows()[1]), 'яй');
    await user.click(within(rows()[0]).getByRole('button', { name: 'Видалити інгредієнт 1' }));

    expect(rows()).toHaveLength(1);
    expect(search(rows()[0])).toHaveValue('яй');
  });
});
