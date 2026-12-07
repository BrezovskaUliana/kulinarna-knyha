import multer, { MulterError } from 'multer';
import { BadRequestError } from '../utils/errors.js';

// Найбільший розмір фото рецепта — 5 МБ
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

// Один файл з поля image у формі multipart/form-data. Файл тримається в пам’яті, а не
// пишеться одразу на диск: справжній тип зображення перевіряється за першими байтами
// ще до того, як у папку завантажень щось потрапить (див. services/uploads.service.js).
// Клієнт надсилає лише поле image, тому текстові поля заборонені, а частина форми одна:
// інакше multer збирав би в req.body будь-яку кількість полів до 1 МБ кожне.
const parseImage = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_SIZE, files: 1, fields: 0, parts: 1 },
}).single('image');

// Помилки multer (MulterError) мають свій код, наприклад LIMIT_FILE_SIZE, і передаються далі
// як є. Інші помилки дає розбір самої форми, коли тіло запиту зіпсоване (немає boundary,
// форма обірвана), — це помилка клієнта, тож відповідь 400, а не 500.
export function uploadImage(req, res, next) {
  parseImage(req, res, (err) => {
    if (err && !(err instanceof MulterError)) {
      next(new BadRequestError('Не вдалося прочитати файл із форми'));
      return;
    }
    next(err);
  });
}
