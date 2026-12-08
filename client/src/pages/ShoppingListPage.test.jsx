import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { ToastProvider } from '../components/ui/Toast.jsx';
import { AuthProvider } from '../context/AuthContext.jsx';
import { ShoppingDraftProvider } from '../context/ShoppingDraftContext.jsx';
import ShoppingListPage from './ShoppingListPage.jsx';

const item = (fields) => ({ ingredientId: 1, checked: false, position: 1, ...fields });

// Пункти приходять не в порядку груп: сторінка сама розкладає їх за довідником
const list = {
  id: 5,
  title: 'Покупки на вихідні',
  createdAt: '2026-12-07T10:00:00.000Z',
  recipes: [{ recipeId: 3, title: 'Деруни', slug: 'deruny', servings: 4 }],
  items: [
    item({ id: 31, name: 'Сметана', group: 'dairy_eggs', quantity: 200, unit: 'g' }),
    item({ id: 32, name: 'Картопля', group: 'vegetables', quantity: 1500, unit: 'g' }),
    item({
      id: 33,
      ingredientId: null,
      name: 'Сіль',
      group: 'spices',
      quantity: null,
      unit: 'to_taste',
    }),
    item({ id: 34, name: 'Борошно', group: 'grains_flour', quantity: 0.1, unit: 'kg' }),
  ],
};

const json = (status, body) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

// Сервер: користувач увійшов, список 5 існує; на інші запити відповідає answer
function stubServer(answer) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url, init) => {
      if (url === '/api/auth/me') {
        return json(200, { user: { id: 1, name: 'Оля', email: 'olia@example.com', role: 'USER' } });
      }
      if (url === '/api/shopping-lists/5') return json(200, list);
      return answer(url, init);
    }),
  );
}

function renderOpenList() {
  render(
    <MemoryRouter initialEntries={['/shopping-list?list=5']}>
      <AuthProvider>
        <ShoppingDraftProvider>
          <ToastProvider>
            <Routes>
              <Route path="/shopping-list" element={<ShoppingListPage />} />
            </Routes>
          </ToastProvider>
        </ShoppingDraftProvider>
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe('ShoppingListPage', () => {
  it('shows an open list grouped in the product-group order with formatted quantities', async () => {
    stubServer();
    renderOpenList();

    const headings = await screen.findAllByRole('heading', { level: 3 });
    expect(headings.map((heading) => heading.textContent)).toEqual([
      'овочі',
      'молочні продукти та яйця',
      'крупи та борошно',
      'спеції та приправи',
    ]);
    expect(screen.getByText('1,5 кг')).toBeInTheDocument();
    expect(screen.getByText('за смаком')).toBeInTheDocument();
  });

  it('checks an item at once and unchecks it with an error toast when saving fails', async () => {
    let respond;
    stubServer(() => new Promise((resolve) => (respond = resolve)));
    const user = userEvent.setup();
    renderOpenList();

    const potato = await screen.findByRole('checkbox', { name: 'Картопля 1,5 кг' });
    await user.click(potato);

    expect(potato).toBeChecked();
    expect(fetch).toHaveBeenLastCalledWith(
      '/api/shopping-lists/5/items/32',
      expect.objectContaining({ method: 'PATCH', body: '{"checked":true}' }),
    );

    const message = 'Внутрішня помилка сервера. Спробуйте пізніше';
    respond(json(500, { error: { status: 500, code: 'INTERNAL_ERROR', message } }));

    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent(message));
    expect(potato).not.toBeChecked();
  });

  it('ends a fast double click with the same mark on screen and on the server', async () => {
    // Сервер зберігає позначку, щойно запит дійшов; перший запит мережа затримує
    let stored = false;
    let deliverFirst;
    stubServer((url, init) => {
      const save = () => {
        stored = JSON.parse(init.body).checked;
        return json(200, { ...list.items[1], checked: stored });
      };
      if (deliverFirst) return save();
      return new Promise((resolve) => (deliverFirst = () => resolve(save())));
    });
    const user = userEvent.setup();
    renderOpenList();

    const potato = await screen.findByRole('checkbox', { name: 'Картопля 1,5 кг' });
    await user.click(potato);
    await user.click(potato);
    expect(potato).not.toBeChecked();

    deliverFirst();

    await waitFor(() => expect(stored).toBe(false));
    expect(potato).not.toBeChecked();
  });
});
