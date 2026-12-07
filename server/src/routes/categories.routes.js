import { ROLES, categorySchema } from '@cookbook/shared';
import { Router } from 'express';
import { create, list, remove, update } from '../controllers/categories.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

// /categories: список, створення, зміна і видалення категорій
const router = Router();

const categoryPatchSchema = categorySchema.partial();
const adminOnly = [requireAuth, requireRole(ROLES.ADMIN)];

router.get('/', list);
router.post('/', adminOnly, validate({ body: categorySchema }), create);
router.patch('/:id', adminOnly, validate({ body: categoryPatchSchema }), update);
router.delete('/:id', adminOnly, remove);

export default router;
