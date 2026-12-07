import { ROLES, ingredientSchema } from '@cookbook/shared';
import { Router } from 'express';
import { create, get, list, remove, update } from '../controllers/ingredients.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

// /ingredients: список, один інгредієнт, створення, зміна і видалення
const router = Router();

const ingredientPatchSchema = ingredientSchema.partial();
const adminOnly = [requireAuth, requireRole(ROLES.ADMIN)];

router.get('/', list);
router.get('/:id', get);
router.post('/', adminOnly, validate({ body: ingredientSchema }), create);
router.patch('/:id', adminOnly, validate({ body: ingredientPatchSchema }), update);
router.delete('/:id', adminOnly, remove);

export default router;
