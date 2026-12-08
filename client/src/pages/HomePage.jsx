import AddRecipeCta from '../components/home/AddRecipeCta.jsx';
import CategoriesSection from '../components/home/CategoriesSection.jsx';
import HomeHero from '../components/home/HomeHero.jsx';
import HomeMarquees from '../components/home/HomeMarquees.jsx';
import PopularSection from '../components/home/PopularSection.jsx';
import WhatToCookTeaser from '../components/home/WhatToCookTeaser.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { getCategories } from '../services/categories.js';
import { searchRecipes } from '../services/recipes.js';

// Функції запитів оголошено поза компонентом: вони не змінюються між рендерами,
// тож useAsync виконує кожен запит один раз (і ще раз — лише після reload)
const loadTopRated = (signal) => searchRecipes({ sort: 'rating', limit: 16 }, { signal });
const loadCategories = (signal) => getCategories({ signal });

// Головна сторінка. Два спільні запити на всі розділи: найкращі за рейтингом рецепти
// (поляроїди, стрічка назв, «Популярні», а з поля total — кількість опублікованих рецептів)
// і категорії (стрічка категорій і плитки)
export default function HomePage() {
  useDocumentTitle('');
  const topRated = useAsync(loadTopRated);
  const categoriesState = useAsync(loadCategories);

  const recipes = topRated.data?.items ?? [];
  const total = topRated.data?.total;
  const categories = categoriesState.data ?? [];

  return (
    <>
      <HomeHero
        recipes={recipes.slice(0, 3)}
        total={total}
        loading={topRated.loading}
        error={topRated.error}
      />
      <HomeMarquees recipes={recipes} categories={categories} />
      <CategoriesSection
        categories={categories}
        total={total}
        loading={categoriesState.loading}
        error={categoriesState.error}
        onRetry={categoriesState.reload}
      />
      <WhatToCookTeaser />
      <PopularSection
        recipes={recipes.slice(0, 8)}
        loading={topRated.loading}
        error={topRated.error}
        onRetry={topRated.reload}
      />
      <AddRecipeCta />
    </>
  );
}
