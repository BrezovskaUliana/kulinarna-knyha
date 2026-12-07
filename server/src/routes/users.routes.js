import { Router } from 'express';
import * as usersController from '../controllers/users.controller.js';
import { requireAuth } from '../middleware/auth.js';

// /users/me: власні рецепти і оцінки користувача, який увійшов
const router = Router();

router.get('/me/recipes', requireAuth, usersController.myRecipes);
router.get('/me/ratings', requireAuth, usersController.myRatings);

export default router;
