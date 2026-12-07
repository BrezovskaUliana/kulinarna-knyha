import { ROLES, moderationSchema, userAdminPatchSchema } from '@cookbook/shared';
import { Router } from 'express';
import {
  listRecipes,
  listUsers,
  setRecipeStatus,
  stats,
  updateUser,
} from '../controllers/admin.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

// /admin: модерація рецептів, користувачі, статистика
const router = Router();

// Увесь розділ лише для адміністратора. Роутер підключено з префіксом /admin,
// тож ця перевірка не зачіпає інших адрес.
router.use(requireAuth, requireRole(ROLES.ADMIN));

router.get('/recipes', listRecipes);
router.patch('/recipes/:id/status', validate({ body: moderationSchema }), setRecipeStatus);
router.get('/users', listUsers);
router.patch('/users/:id', validate({ body: userAdminPatchSchema }), updateUser);
router.get('/stats', stats);

export default router;
