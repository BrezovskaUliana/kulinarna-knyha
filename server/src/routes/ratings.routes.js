import { ratingSchema } from '@cookbook/shared';
import { Router } from 'express';
import * as ratingsController from '../controllers/ratings.controller.js';
import { authOptional, requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

// /recipes/:id/rating (PUT, DELETE) і /recipes/:id/ratings (GET).
// Middleware стоять на кожному маршруті, а не в router.use(): цей роутер підключено
// перед іншими роутерами /recipes, і router.use() діяв би й на їхні маршрути.
const router = Router();

router.put('/:id/rating', requireAuth, validate({ body: ratingSchema }), ratingsController.rate);
router.delete('/:id/rating', requireAuth, ratingsController.remove);
// Оцінки опублікованого рецепта бачать усі, зокрема гості
router.get('/:id/ratings', authOptional, ratingsController.list);

export default router;
