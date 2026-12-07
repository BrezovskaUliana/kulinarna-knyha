import { Router } from 'express';
import adminRoutes from './admin.routes.js';
import authRoutes from './auth.routes.js';
import categoriesRoutes from './categories.routes.js';
import favoritesRoutes from './favorites.routes.js';
import healthRoutes from './health.routes.js';
import ingredientsRoutes from './ingredients.routes.js';
import ratingsRoutes from './ratings.routes.js';
import recipesRoutes from './recipes.routes.js';
import reportsRoutes from './reports.routes.js';
import searchRoutes from './search.routes.js';
import shoppingListsRoutes from './shoppingLists.routes.js';
import uploadsRoutes from './uploads.routes.js';
import usersRoutes from './users.routes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/categories', categoriesRoutes);
router.use('/ingredients', ingredientsRoutes);
router.use('/uploads', uploadsRoutes);

// Express перебирає маршрути в порядку підключення. Пошук, оцінки і звіти стоять
// перед recipes: GET /recipes/what-to-cook має дістатися search, інакше
// GET /recipes/:idOrSlug у recipes прийме «what-to-cook» за slug рецепта.
// Пошук, оцінки і звіти мають спільні префікси з наступними роутерами, тому їхні middleware
// вішаються на окремі маршрути, а не через router.use() без шляху: у пошуку чи оцінках
// він діяв би і на всі наступні маршрути /recipes (requireAuth закрив би
// GET /recipes/:idOrSlug для гостей), у звітах — на всі наступні маршрути.
router.use('/recipes', searchRoutes); // GET /recipes, GET /recipes/what-to-cook
router.use('/recipes', ratingsRoutes); // /recipes/:id/rating, /recipes/:id/ratings

// Звіти обслуговують два префікси (/recipes і /shopping-lists), тому підключені без
// префікса: у файлі повні шляхи.
router.use(reportsRoutes); // /recipes/:id/pdf, /shopping-lists/:id/pdf

router.use('/recipes', recipesRoutes); // CRUD
router.use('/favorites', favoritesRoutes);
router.use('/shopping-lists', shoppingListsRoutes);
router.use('/users', usersRoutes);
router.use('/admin', adminRoutes);

export default router;
