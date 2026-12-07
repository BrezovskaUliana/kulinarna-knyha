// PDF-звіти для друку: картка рецепта на N порцій і список покупок у дві колонки
// з квадратами для позначок
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  APP_NAME,
  DIFFICULTY_LABELS,
  calcNutrition,
  formatQuantity,
  groupItems,
  scaleIngredients,
} from '@cookbook/shared';
import PDFDocument from 'pdfkit';
import { env } from '../config/env.js';
import { prisma } from '../models/prisma.js';
import { toRecipeLines } from '../models/recipe.model.js';
import { NotFoundError } from '../utils/errors.js';
import { findVisibleRecipe } from './search.service.js';

// Стандартні шрифти PDF (Helvetica та інші) не мають кирилиці, тому шрифт DejaVu Sans
// вбудовується в кожен файл. Ліцензія шрифту — assets/fonts/LICENSE.
const FONTS = {
  regular: fileURLToPath(new URL('../assets/fonts/DejaVuSans.ttf', import.meta.url)),
  bold: fileURLToPath(new URL('../assets/fonts/DejaVuSans-Bold.ttf', import.meta.url)),
};

// Кольори з палітри сайту (client/src/styles/index.css)
const COLORS = {
  ink: '#2a1c13',
  soft: '#4b3b30',
  muted: '#6f5e51',
  accent: '#b04a2c',
  line: '#e5d9c8',
};

// Розміри шрифту, пт
const SIZE = { footer: 8, small: 8.5, body: 10.5, subtitle: 12, title: 22 };

// Заголовки розділів і груп продуктів: розмір, колір і відступ над заголовком
const SECTION_HEADING = { size: 13, color: COLORS.accent, space: 16 };
const GROUP_HEADING = { size: 11, color: COLORS.ink, space: 10 };

const MARGIN = 50;
// Проміжок між рядками всередині абзацу і між рядками списку, пт
const LINE_GAP = 2;
const ROW_GAP = 5;
// Відступи тексту від лівого краю: після кількості, номера кроку, позначки, квадрата
const QUANTITY_INDENT = 92;
const STEP_INDENT = 22;
const BULLET_INDENT = 14;
const CHECKBOX_INDENT = 20;
const CHECKBOX_SIZE = 9;
// Продукти у списку покупок ідуть у дві колонки з проміжком між ними, пт
const PRODUCT_COLUMNS = 2;
const COLUMN_GAP = 24;
// Відступ тексту від верхньої й нижньої межі клітинки таблиці, пт
const CELL_PADDING = 4;
const PHOTO_MAX_HEIGHT = 250;
// pdfkit вбудовує лише JPEG і PNG; WebP, який дозволяє завантаження, пропускаємо
const PHOTO_EXTENSIONS = ['.jpg', '.jpeg', '.png'];

// Дати у звітах за київським часом: сервер на хостингу працює в UTC
const dateFormat = new Intl.DateTimeFormat('uk-UA', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  timeZone: 'Europe/Kyiv',
});

// Форми слова «порція» за числом: «2 порції», а після «на» — «на 1 порцію»
const pluralRules = new Intl.PluralRules('uk');
const SERVINGS_WORDS = { one: 'порція', few: 'порції', many: 'порцій', other: 'порції' };
const SERVINGS_WORDS_AFTER_NA = { one: 'порцію', few: 'порції', many: 'порцій', other: 'порції' };

// Фото, яке pdfkit не зміг вставити в документ (див. drawPhoto)
class PhotoError extends Error {}

// Картка рецепта на servings порцій (не задано — скільки в рецепті). PDF бачать ті самі
// користувачі, що й сторінку рецепта: чужий неопублікований рецепт дає 404.
export async function recipePdf(idOrSlug, user, servings) {
  const recipe = await findVisibleRecipe(idOrSlug, user);
  const portions = servings ?? recipe.servings;
  const lines = scaleIngredients(toRecipeLines(recipe), recipe.servings, portions);
  const build = (withPhoto) =>
    buildPdf(recipe.title, (doc) => drawRecipe(doc, recipe, lines, portions, withPhoto));
  let pdf;
  try {
    pdf = await build(true);
  } catch (error) {
    // Документ, у який не вдалося вставити фото, завершити вже не можна, тому будуємо
    // картку заново без фото. Інші помилки не повторюємо: вони дають відповідь 500.
    if (!(error instanceof PhotoError)) {
      throw error;
    }
    pdf = await build(false);
  }
  return { pdf, slug: recipe.slug, title: recipe.title };
}

// Список покупок користувача; чужий список дає такий самий 404, як і неіснуючий
export async function shoppingListPdf(listId, user) {
  const list = await prisma.shoppingList.findFirst({
    where: { id: listId, userId: user.id },
    include: {
      recipes: { orderBy: { recipeId: 'asc' }, include: { recipe: { select: { title: true } } } },
      items: { orderBy: { position: 'asc' } },
    },
  });
  if (!list) {
    throw new NotFoundError('Список покупок не знайдено');
  }
  const pdf = await buildPdf(list.title, (doc) => drawShoppingList(doc, list));
  return { pdf, title: list.title };
}

// Створює документ A4, малює вміст функцією draw і повертає готовий PDF як Buffer.
// Сторінки тримаються в пам’яті (bufferPages), щоб наприкінці, коли відомо їхню кількість,
// дописати на кожну колонтитул «сторінка i з n».
function buildPdf(title, draw) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4',
      margin: MARGIN,
      bufferPages: true,
      // Програма перегляду показує назву документа, а не назву файлу
      displayTitle: true,
      info: { Title: title, Author: APP_NAME, Creator: APP_NAME },
    });
    const chunks = [];
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
    doc.registerFont('regular', FONTS.regular);
    doc.registerFont('bold', FONTS.bold);
    draw(doc);
    drawFooters(doc);
    doc.end();
  });
}

function drawRecipe(doc, recipe, lines, servings, withPhoto) {
  drawTitle(doc, recipe.title);
  doc.font('regular').fontSize(SIZE.subtitle).fillColor(COLORS.accent).text(recipe.category.name);
  doc.moveDown(0.6);
  const totalMinutes = recipe.prepMinutes + recipe.cookMinutes;
  doc
    .fontSize(SIZE.body)
    .fillColor(COLORS.soft)
    .text(
      `Підготовка: ${recipe.prepMinutes} хв · Приготування: ${recipe.cookMinutes} хв · Разом: ${totalMinutes} хв`,
      { lineGap: LINE_GAP },
    )
    .text(`Складність: ${DIFFICULTY_LABELS[recipe.difficulty]} · Порцій: ${servings}`, {
      lineGap: LINE_GAP,
    });
  if (withPhoto) {
    drawPhoto(doc, recipe);
  }
  drawIngredients(doc, recipe, lines, servings);
  drawNutrition(doc, lines, servings);
  drawSteps(doc, recipe.steps);
}

// Фото на всю ширину тексту (не вище PHOTO_MAX_HEIGHT) і підпис з автором під ним
function drawPhoto(doc, recipe) {
  const photo = openPhoto(doc, recipe.imageUrl);
  if (!photo) {
    return;
  }
  doc.moveDown(1);
  // Пікселі деяких PNG (наприклад, з прозорістю) pdfkit розпаковує лише тут, під час вставлення.
  // Якщо вони зіпсовані, у документі лишається недописаний об’єкт фото, і файл не завершиться.
  try {
    doc.image(photo, { fit: [contentWidth(doc), PHOTO_MAX_HEIGHT], align: 'center' });
  } catch {
    throw new PhotoError('Не вдалося вставити фото');
  }
  if (recipe.imageCredit) {
    doc.font('regular').fontSize(SIZE.small).fillColor(COLORS.muted);
    doc.moveDown(0.3).text(recipe.imageCredit, { align: 'center' });
  }
}

// Фото з папки завантажень або null. Чужі адреси не завантажуємо, а шлях на кшталт
// /uploads/../.env не може вийти за межі папки.
function openPhoto(doc, imageUrl) {
  if (!imageUrl?.startsWith('/uploads/')) {
    return null;
  }
  const filePath = path.resolve(env.uploadDir, imageUrl.slice('/uploads/'.length));
  const insideUploads = filePath.startsWith(env.uploadDir + path.sep);
  if (!insideUploads || !PHOTO_EXTENSIONS.includes(path.extname(filePath).toLowerCase())) {
    return null;
  }
  try {
    return doc.openImage(filePath);
  } catch {
    // Файлу немає або всередині не JPEG/PNG: картка буде без фото, а не помилка 500
    return null;
  }
}

function drawIngredients(doc, recipe, lines, servings) {
  // Примітки (наприклад, «середній») беремо з рядків рецепта: порядок той самий
  const rows = lines.map((line, index) => ({
    quantity: formatQuantity(line.quantity, line.unit),
    text: line.name,
    note: recipe.ingredients[index].note,
    indent: QUANTITY_INDENT,
  }));
  const word = SERVINGS_WORDS_AFTER_NA[pluralRules.select(servings)];
  heading(doc, `Інгредієнти на ${servings} ${word}`, SECTION_HEADING, rowHeight(doc, rows[0]));
  for (const row of rows) {
    hangingRow(doc, row, (left, top) => {
      doc.font('bold').fillColor(COLORS.ink);
      doc.text(row.quantity, left, top, { lineBreak: false });
    });
  }
}

// Таблиця калорійності й БЖВ на порцію і на всю страву. Інгредієнти, які не вдалося
// перевести в грами (наприклад, лавровий лист у штуках), перелічено під таблицею.
function drawNutrition(doc, lines, servings) {
  const { total, perServing, unknown } = calcNutrition(lines, servings);
  const rows = [
    ['Калорійність (ккал)', 'kcal'],
    ['Білки (г)', 'protein'],
    ['Жири (г)', 'fat'],
    ['Вуглеводи (г)', 'carbs'],
  ].map(([label, key]) => [
    label,
    perServing[key].toLocaleString('uk-UA'),
    total[key].toLocaleString('uk-UA'),
  ]);
  doc.font('regular').fontSize(SIZE.body);
  // Таблицю (заголовок і чотири рядки) тримаємо разом із заголовком розділу
  const tableHeight = 5 * (doc.currentLineHeight() + 2 * CELL_PADDING);
  heading(doc, 'Харчова цінність', SECTION_HEADING, tableHeight);
  doc.font('regular').fontSize(SIZE.body);
  doc.table({
    columnStyles: [
      '*',
      { width: 110, align: { x: 'right' } },
      { width: 150, align: { x: 'right' } },
    ],
    rowStyles: (index) => (index === 0 ? { font: { src: 'bold' }, border: [0, 0, 1, 0] } : {}),
    defaultStyle: {
      border: [0, 0, 0.5, 0],
      borderColor: COLORS.line,
      // Без бічних відступів: підписи стоять на одній лінії із заголовком, числа — з правим полем
      padding: [CELL_PADDING, 0],
      textColor: COLORS.ink,
    },
    data: [['', 'На порцію', `Усього на ${servings} порц.`], ...rows],
  });
  if (unknown.length > 0) {
    const names = unknown.map((item) => item.name).join(', ');
    doc.font('regular').fontSize(SIZE.small).fillColor(COLORS.muted);
    doc.moveDown(0.5).text(`Без урахування: ${names}`);
  }
}

// Кроки з номером ліворуч і висячим відступом тексту
function drawSteps(doc, steps) {
  const rows = steps.map((step, index) => ({
    number: `${index + 1}.`,
    text: step.text,
    indent: STEP_INDENT,
  }));
  heading(doc, 'Приготування', SECTION_HEADING, rowHeight(doc, rows[0]));
  for (const row of rows) {
    hangingRow(doc, row, (left, top) => {
      doc.font('bold').fillColor(COLORS.accent).text(row.number, left, top, { lineBreak: false });
    });
  }
}

function drawShoppingList(doc, list) {
  drawTitle(doc, list.title);
  doc.font('regular').fontSize(SIZE.body).fillColor(COLORS.muted);
  doc.moveDown(0.3).text(`Створено: ${dateFormat.format(list.createdAt)}`);
  // Рецепт, видалений після складання списку, зникає зі списку рецептів (каскадно)
  if (list.recipes.length > 0) {
    const rows = list.recipes.map((source) => ({
      text: `${source.recipe.title} — ${source.servings} ${SERVINGS_WORDS[pluralRules.select(source.servings)]}`,
      indent: BULLET_INDENT,
    }));
    heading(doc, 'Рецепти', SECTION_HEADING, rowHeight(doc, rows[0]));
    for (const row of rows) {
      hangingRow(doc, row, (left, top) => {
        doc.font('bold').fillColor(COLORS.accent).text('•', left, top, { lineBreak: false });
      });
    }
  }
  drawProducts(doc, list.items);
}

// Продукти за групами у дві колонки під шапкою списку. Ліва колонка заповнюється згори донизу,
// потім текст продовжується вгорі правої (на тій самій висоті, що й ліва), далі — нова сторінка,
// знову з лівої колонки. Заголовок групи переходить у наступну колонку разом із першим продуктом.
function drawProducts(doc, items) {
  const column = createColumns(doc, PRODUCT_COLUMNS, doc.y + GROUP_HEADING.space);
  doc.y = column.top;
  for (const group of groupItems(items)) {
    const rows = group.items.map((item) => ({
      text: `${item.name} — ${formatQuantity(item.quantity, item.unit)}`,
      indent: CHECKBOX_INDENT,
      checked: item.checked,
    }));
    const label = group.label.charAt(0).toUpperCase() + group.label.slice(1);
    heading(doc, label, GROUP_HEADING, rowHeight(doc, rows[0], column), column);
    for (const row of rows) {
      hangingRow(doc, row, (left, top) => drawCheckbox(doc, left, top, row.checked), column);
    }
  }
}

// Назва застосунку дрібно над назвою документа
function drawTitle(doc, title) {
  doc.font('regular').fontSize(SIZE.small).fillColor(COLORS.muted);
  doc.text(APP_NAME.toUpperCase(), { characterSpacing: 0.8 });
  doc.moveDown(0.4);
  doc.font('bold').fontSize(SIZE.title).fillColor(COLORS.ink).text(title);
}

// Заголовок розділу в колонці column (без неї — на всю ширину сторінки). Під ним має
// вміститися перший рядок розділу (висотою firstHeight), інакше заголовок переходить
// у наступну колонку чи на нову сторінку разом із ним, а не лишається сам унизу.
function heading(doc, text, style, firstHeight, column = createColumns(doc)) {
  doc.font('bold').fontSize(style.size);
  const height = doc.heightOfString(text, { width: column.width }) + ROW_GAP + firstHeight;
  ensureSpace(doc, style.space + height, column);
  // Відступ над заголовком не потрібен, якщо заголовок відкриває колонку чи сторінку
  if (doc.y > column.top) {
    doc.y += style.space;
  }
  doc.fillColor(style.color).text(text, column.x, doc.y, { width: column.width });
  doc.y += ROW_GAP;
}

// Висота рядка списку: текст праворуч від відступу row.indent
function rowHeight(doc, row, column = createColumns(doc)) {
  const text = row.note ? `${row.text} (${row.note})` : row.text;
  doc.font('regular').fontSize(SIZE.body);
  return doc.heightOfString(text, textOptions(row, column)) + ROW_GAP;
}

function textOptions(row, column) {
  return { width: column.width - row.indent, lineGap: LINE_GAP };
}

// Рядок списку з висячим відступом: drawLabel малює мітку ліворуч (кількість, номер кроку,
// позначку чи квадрат), а текст праворуч переноситься з тим самим відступом у межах колонки.
// Рядок не розривається: якщо не вміщається, весь переходить у наступну колонку чи на сторінку.
// Куплений пункт списку покупок (row.checked) — сірим і закресленим.
function hangingRow(doc, row, drawLabel, column = createColumns(doc)) {
  const height = rowHeight(doc, row, column);
  ensureSpace(doc, height, column);
  const top = doc.y;
  drawLabel(column.x, top);
  const options = textOptions(row, column);
  doc
    .font('regular')
    .fontSize(SIZE.body)
    .fillColor(row.checked ? COLORS.muted : COLORS.ink);
  doc.text(row.text, column.x + row.indent, top, {
    ...options,
    strike: row.checked,
    continued: Boolean(row.note),
  });
  if (row.note) {
    doc.fillColor(COLORS.muted).text(` (${row.note})`);
  }
  doc.x = column.x;
  doc.y = top + height;
}

// Квадрат для позначки на рівні першого рядка тексту; для купленого — з галочкою
function drawCheckbox(doc, x, top, checked) {
  doc.font('regular').fontSize(SIZE.body);
  const y = top + (doc.currentLineHeight() - CHECKBOX_SIZE) / 2;
  doc.save();
  doc.lineWidth(0.8).strokeColor(checked ? COLORS.muted : COLORS.soft);
  doc.rect(x, y, CHECKBOX_SIZE, CHECKBOX_SIZE).stroke();
  if (checked) {
    doc.lineWidth(1.4).lineCap('round').lineJoin('round').strokeColor(COLORS.accent);
    doc
      .moveTo(x + 2, y + 4.6)
      .lineTo(x + 3.9, y + 6.8)
      .lineTo(x + 7.3, y + 2.3)
      .stroke();
  }
  doc.restore();
}

// Колонтитул на кожній сторінці. Він стоїть у нижньому полі, а текст за межею поля pdfkit
// переносить на нову сторінку, тому на час запису нижнє поле сторінки дорівнює нулю
// (інакше після кожного колонтитула з’являлася б порожня сторінка).
function drawFooters(doc) {
  const generated = dateFormat.format(new Date());
  const { count } = doc.bufferedPageRange();
  for (let index = 0; index < count; index++) {
    doc.switchToPage(index);
    const { margins } = doc.page;
    const bottomMargin = margins.bottom;
    margins.bottom = 0;
    const y = doc.page.height - MARGIN / 2 - SIZE.footer;
    doc
      .moveTo(margins.left, y - 6)
      .lineTo(margins.left + contentWidth(doc), y - 6)
      .lineWidth(0.5)
      .strokeColor(COLORS.line)
      .stroke();
    doc.font('regular').fontSize(SIZE.footer).fillColor(COLORS.muted);
    doc.text(
      `${APP_NAME} · сформовано ${generated} · сторінка ${index + 1} з ${count}`,
      margins.left,
      y,
      { width: contentWidth(doc), align: 'center', lineBreak: false },
    );
    margins.bottom = bottomMargin;
  }
}

// Колонка, у якій зараз іде текст: лівий край x, ширина, верх і низ на сторінці та номер
// index із count колонок. Без count і top — одна колонка на всю ширину від верхнього поля.
function createColumns(doc, count = 1, top = doc.page.margins.top) {
  return {
    x: doc.page.margins.left,
    width: (contentWidth(doc) - (count - 1) * COLUMN_GAP) / count,
    top,
    bottom: doc.page.height - doc.page.margins.bottom,
    index: 0,
    count,
  };
}

// Якщо блок висотою height не вміщається до низу колонки, переходимо вгору наступної колонки
// (на тій самій висоті), а з останньої — на нову сторінку в першу колонку від верхнього поля.
// Переходимо, доки блок не вміститься; з початку нової сторінки далі переходити нікуди.
function ensureSpace(doc, height, column) {
  while (doc.y + height > column.bottom && doc.y > doc.page.margins.top) {
    if (column.index < column.count - 1) {
      column.index += 1;
      column.x += column.width + COLUMN_GAP;
    } else {
      doc.addPage();
      column.index = 0;
      column.x = doc.page.margins.left;
      column.top = doc.page.margins.top;
    }
    doc.y = column.top;
  }
}

function contentWidth(doc) {
  return doc.page.width - doc.page.margins.left - doc.page.margins.right;
}
