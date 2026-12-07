import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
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

function renderCard(overrides = {}) {
  return render(
    <MemoryRouter>
      <RecipeCard recipe={{ ...recipe, ...overrides }} />
    </MemoryRouter>,
  );
}

describe('RecipeCard', () => {
  it('links the title to the recipe and shows formatted time, calories and rating', () => {
    renderCard();

    expect(screen.getByRole('link', { name: 'Український борщ' })).toHaveAttribute(
      'href',
      '/recipes/ukrainskyi-borshch',
    );
    expect(screen.getByText('1 год 20 хв')).toBeInTheDocument();
    expect(screen.getByText('215 ккал')).toBeInTheDocument();
    expect(screen.getByText('4,6')).toBeInTheDocument();
  });

  it('shows a designed placeholder instead of a photo when there is no image', () => {
    const { container } = renderCard({ imageUrl: null });

    expect(screen.getByRole('img', { name: 'Фото страви відсутнє' })).toBeInTheDocument();
    expect(container.querySelector('img')).toBeNull();
  });
});
