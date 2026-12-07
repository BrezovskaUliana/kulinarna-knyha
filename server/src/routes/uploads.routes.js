import { Router } from 'express';
import { create } from '../controllers/uploads.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';

// /uploads/image: завантаження фото рецепта (поле image у multipart/form-data)
const router = Router();

// Спершу перевіряється вхід, тож файл від гостя сервер навіть не читає
router.post('/image', requireAuth, uploadImage, create);

export default router;
