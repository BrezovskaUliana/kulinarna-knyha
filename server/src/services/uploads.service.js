import { randomUUID } from 'node:crypto';
import { unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { env } from '../config/env.js';
import { prisma } from '../models/prisma.js';
import { AppError } from '../utils/errors.js';

// Content-Security-Policy (script-src 'self') дозволяє скрипти з цього ж сайту, а отже і з
// /uploads. Тому там ніколи не можна зберігати нічого виконуваного: лише зображення JPEG,
// PNG і WEBP під іменем, яке створює сервер.

// Сигнатури — перші байти файлу, за якими впізнається формат
const JPEG = Buffer.from([0xff, 0xd8, 0xff]);
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const RIFF = Buffer.from('RIFF');
const WEBP = Buffer.from('WEBP');

// Файл, який створив цей сервер: ім’я з uuid прямо в /uploads/ (не seed і не інша папка)
const GENERATED_IMAGE_URL = /^\/uploads\/([0-9a-f-]{36}\.(?:jpg|png|webp))$/;

function hasBytesAt(buffer, signature, offset) {
  return buffer.subarray(offset, offset + signature.length).equals(signature);
}

// Тип зображення лише за вмістом файлу. Назві файлу й mimetype від клієнта не віримо:
// їх легко підробити, наприклад надіслати HTML-сторінку як photo.png.
function detectImageType(buffer) {
  if (hasBytesAt(buffer, JPEG, 0)) {
    return 'jpg';
  }
  if (hasBytesAt(buffer, PNG, 0)) {
    return 'png';
  }
  // WEBP лежить у контейнері RIFF: «RIFF», 4 байти довжини, потім «WEBP»
  if (hasBytesAt(buffer, RIFF, 0) && hasBytesAt(buffer, WEBP, 8)) {
    return 'webp';
  }
  return null;
}

// Зберігає завантажене зображення і повертає його адресу
export async function saveImage(file) {
  if (!file) {
    throw new AppError(400, 'FILE_REQUIRED', 'Оберіть файл зображення');
  }
  const type = detectImageType(file.buffer);
  if (!type) {
    throw new AppError(
      400,
      'UNSUPPORTED_FILE_TYPE',
      'Підтримуються лише зображення JPEG, PNG і WEBP',
    );
  }
  const name = `${randomUUID()}.${type}`;
  // Прапорець wx: файл лише створюється, наявний ніколи не перезаписується
  await writeFile(path.join(env.uploadDir, name), file.buffer, { flag: 'wx' });
  return { url: `/uploads/${name}` };
}

// Видаляє файл фото, коли рецепт його більше не використовує. Діє лише на файли, які створив
// цей сервер, і лише коли жоден рецепт не має цієї адреси: інакше користувач міг би вказати
// у своєму рецепті чуже фото, видалити рецепт і так видалити чужий файл.
export async function removeUploadedImage(url) {
  const match = GENERATED_IMAGE_URL.exec(url ?? '');
  if (!match) {
    return;
  }
  if ((await prisma.recipe.count({ where: { imageUrl: url } })) > 0) {
    return;
  }
  // Файлу вже може не бути; рецепт тоді все одно змінено чи видалено, тож помилку пропускаємо
  await unlink(path.join(env.uploadDir, match[1])).catch(() => {});
}
