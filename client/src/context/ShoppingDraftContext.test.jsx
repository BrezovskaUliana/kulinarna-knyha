import { describe, expect, it } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useShoppingDraft } from '../hooks/useShoppingDraft.js';
import { ShoppingDraftProvider } from './ShoppingDraftContext.jsx';

describe('ShoppingDraftProvider', () => {
  it('keeps the other stored recipes when one stored item is invalid', () => {
    const syrnyky = { recipeId: 7, slug: 'syrnyky', title: 'Сирники', servings: 2 };
    const broken = { recipeId: '12', slug: 'borshch', title: 'Борщ', servings: 4 };
    localStorage.setItem('cookbook:shopping-draft', JSON.stringify([syrnyky, broken]));

    const { result } = renderHook(() => useShoppingDraft(), { wrapper: ShoppingDraftProvider });

    expect(result.current.items).toEqual([syrnyky]);
  });
});
