import { searchQuerySchema, whatToCookQuerySchema } from '@cookbook/shared';
import { Router } from 'express';
import * as searchController from '../controllers/search.controller.js';
import { authOptional } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

// /recipes: пошук, «що приготувати» і сторінка рецепта.
// Middleware стоять на кожному маршруті, а не в router.use(): цей роутер підключено
// перед іншими роутерами /recipes, і router.use() діяв би й на їхні маршрути.
const router = Router();

router.get('/', validate({ query: searchQuerySchema }), searchController.search);
// what-to-cook стоїть перед /:idOrSlug, інакше його прийняли б за slug рецепта
router.get(
  '/what-to-cook',
  validate({ query: whatToCookQuerySchema }),
  searchController.whatToCook,
);
// Гість бачить опубліковані рецепти, автор і адміністратор — ще й неопубліковані
router.get('/:idOrSlug', authOptional, searchController.getRecipe);

export default router;
