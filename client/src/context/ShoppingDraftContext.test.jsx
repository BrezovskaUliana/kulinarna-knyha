import { beforeEach, describe, expect, it } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useShoppingDraft } from '../hooks/useShoppingDraft.js';
import { AuthContext } from './AuthContext.jsx';
import { ShoppingDraftProvider } from './ShoppingDraftContext.jsx';

const olena = { id: 2, name: 'Олена Коваль' };
const admin = { id: 1, name: 'Адміністратор' };
const borshch = { recipeId: 12, slug: 'borshch', title: 'Борщ', servings: 4 };
const medovyk = { recipeId: 30, slug: 'medovyk', title: 'Медовик', servings: 12 };

// Чернетка під контекстом входу, який тест змінює: signIn(null) — вихід, signIn(user) — вхід
function renderDraft(initialUser) {
  let auth = { user: initialUser, loading: false };
  const wrapper = ({ children }) => (
    <AuthContext value={auth}>
      <ShoppingDraftProvider>{children}</ShoppingDraftProvider>
    </AuthContext>
  );
  const view = renderHook(() => useShoppingDraft(), { wrapper });
  const signIn = (user) => {
    auth = { user, loading: false };
    view.rerender();
  };
  return { result: view.result, signIn };
}

describe('ShoppingDraftProvider', () => {
  beforeEach(() => localStorage.clear());

  it('keeps the other stored recipes when one stored item is invalid', () => {
    const syrnyky = { recipeId: 7, slug: 'syrnyky', title: 'Сирники', servings: 2 };
    const broken = { recipeId: '12', slug: 'borshch', title: 'Борщ', servings: 4 };
    localStorage.setItem('cookbook:shopping-draft:guest', JSON.stringify([syrnyky, broken]));

    const { result } = renderDraft(null);

    expect(result.current.items).toEqual([syrnyky]);
  });

  it('shows no one else’s draft after logout or a login to another account', () => {
    const { result, signIn } = renderDraft(olena);
    act(() => result.current.addRecipe(borshch));

    signIn(null);
    expect(result.current.items).toEqual([]);
    signIn(admin);
    expect(result.current.items).toEqual([]);
    signIn(olena);
    expect(result.current.items).toEqual([borshch]);
  });

  it('carries a guest’s draft into the account they log in to', () => {
    const { result, signIn } = renderDraft(null);
    act(() => result.current.addRecipe(medovyk));

    signIn(admin);
    expect(result.current.items).toEqual([medovyk]);
    signIn(null);
    expect(result.current.items).toEqual([]);
  });
});
