import { Router } from 'express';
import * as favoritesController from '../controllers/favorites.controller.js';
import { requireAuth } from '../middleware/auth.js';

// /favorites: обрані рецепти користувача, який увійшов
const router = Router();

router.get('/', requireAuth, favoritesController.listFavorites);
router.post('/:recipeId', requireAuth, favoritesController.addFavorite);
router.delete('/:recipeId', requireAuth, favoritesController.removeFavorite);

export default router;
