import { itemPatchSchema, shoppingListCreateSchema } from '@cookbook/shared';
import { Router } from 'express';
import * as shoppingListsController from '../controllers/shoppingLists.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

// /shopping-lists: списки покупок користувача, який увійшов; чужі списки йому недоступні.
// PDF списку (GET /shopping-lists/:id/pdf) віддає роутер звітів.
const router = Router();

router.get('/', requireAuth, shoppingListsController.listShoppingLists);
router.post(
  '/',
  requireAuth,
  validate({ body: shoppingListCreateSchema }),
  shoppingListsController.createShoppingList,
);
router.get('/:id', requireAuth, shoppingListsController.getShoppingList);
router.patch(
  '/:id/items/:itemId',
  requireAuth,
  validate({ body: itemPatchSchema }),
  shoppingListsController.updateItem,
);
router.delete('/:id', requireAuth, shoppingListsController.deleteShoppingList);

export default router;
