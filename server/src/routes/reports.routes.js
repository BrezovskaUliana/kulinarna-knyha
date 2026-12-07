import { Router } from 'express';
import * as reportsController from '../controllers/reports.controller.js';
import { authOptional, requireAuth } from '../middleware/auth.js';

// PDF-звіти. Роутер підключено без префікса (він обслуговує і /recipes, і /shopping-lists),
// тому шляхи повні, а middleware стоять на кожному маршруті: router.use() без шляху
// діяв би на всі маршрути, підключені після цього роутера.
const router = Router();

// Гість отримує PDF опублікованого рецепта, автор і адміністратор — ще й неопублікованого
router.get('/recipes/:id/pdf', authOptional, reportsController.recipePdf);
router.get('/shopping-lists/:id/pdf', requireAuth, reportsController.shoppingListPdf);

export default router;
