import { recipeInputSchema } from '@cookbook/shared';
import { Router } from 'express';
import { create, remove, update } from '../controllers/recipes.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

// /recipes: створення, зміна і видалення рецепта. Middleware стоять на кожному маршруті
// окремо, а не через router.use(): префікс /recipes спільний з іншими роутерами
// (див. routes/index.js), і вхід не повинен вимагатися для чужих адрес.
const router = Router();

router.post('/', requireAuth, validate({ body: recipeInputSchema }), create);
router.patch('/:id', requireAuth, validate({ body: recipeInputSchema }), update);
router.delete('/:id', requireAuth, remove);

export default router;
