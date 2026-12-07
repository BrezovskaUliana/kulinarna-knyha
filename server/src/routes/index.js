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

// Маршрути /recipes розкладено по чотирьох роутерах: search (пошук, what-to-cook і
// GET /recipes/:idOrSlug), ratings, reports (PDF) і recipes (створення, зміна, видалення).
// Їхні адреси не перетинаються за методом і шляхом, тому порядок підключення не важливий.
// Middleware стоять на окремих маршрутах у самих файлах, а не через router.use() без шляху:
// інакше вони діяли б і на роутери, підключені після них, і вхід вимагався б для чужих адрес.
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
