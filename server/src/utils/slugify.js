// Найбільша довжина slug, як у схемі slug (shared/src/schemas/common.js)
const MAX_LENGTH = 80;

// Транслітерація за таблицею з постанови КМУ № 55 від 27.01.2010
const LETTERS = {
  а: 'a',
  б: 'b',
  в: 'v',
  г: 'h',
  ґ: 'g',
  д: 'd',
  е: 'e',
  є: 'ie',
  ж: 'zh',
  з: 'z',
  и: 'y',
  і: 'i',
  ї: 'i',
  й: 'i',
  к: 'k',
  л: 'l',
  м: 'm',
  н: 'n',
  о: 'o',
  п: 'p',
  р: 'r',
  с: 's',
  т: 't',
  у: 'u',
  ф: 'f',
  х: 'kh',
  ц: 'ts',
  ч: 'ch',
  ш: 'sh',
  щ: 'shch',
  ь: '',
  ю: 'iu',
  я: 'ia',
};

// На початку слова ці літери передаються інакше: Єнакієве → Yenakiieve, Яготин → Yahotyn
const WORD_START = { є: 'ye', ї: 'yi', й: 'y', ю: 'yu', я: 'ya' };

// Апострофи, якими пишуть слова на кшталт «м’ясо»; латиницею вони не передаються
const APOSTROPHES = ["'", '’', 'ʼ', '‘', '`'];

// Літера кирилиці чи латиниці, навіть якої немає в таблиці (ы, é), — частина слова
const LETTER = /[\p{Script=Cyrillic}\p{Script=Latin}]/u;

// Одна українська літера латиницею з урахуванням попереднього символу
function letterToLatin(letter, previous, atWordStart) {
  // «зг» передається як «zgh», щоб не читалося як «ж»: Згорани → Zghorany
  if (letter === 'г' && previous === 'з') {
    return 'gh';
  }
  if (atWordStart && letter in WORD_START) {
    return WORD_START[letter];
  }
  return LETTERS[letter];
}

// Slug для адреси з назви рецепта чи категорії: «Борщ український» → «borshch-ukrainskyi».
// Латинські літери й цифри лишаються, усе інше (пробіли, розділові знаки, емодзі)
// стає одним дефісом. Якщо нічого не лишилося, повертається порожній рядок.
export function slugify(text) {
  const source = String(text ?? '')
    .normalize('NFC')
    .toLocaleLowerCase('uk');
  let slug = '';
  let previous = '';
  // Чи попередній символ належить слову: літера або апостроф усередині слова
  let insideWord = false;

  for (const char of source) {
    // Апостроф усередині слова пропускається, і слово триває: м’ясо → miaso
    if (insideWord && APOSTROPHES.includes(char)) {
      continue;
    }
    if (char in LETTERS) {
      slug += letterToLatin(char, previous, !insideWord);
    } else if (/[a-z0-9]/.test(char)) {
      slug += char;
    } else {
      slug += '-';
    }
    insideWord = LETTER.test(char);
    previous = char;
  }

  // Кілька дефісів поспіль стають одним, дефіси на краях прибираються
  slug = slug.replace(/-+/g, '-').replace(/^-|-$/g, '');
  // Обрізаємо до найбільшої довжини так, щоб у кінці не лишився дефіс
  return slug.slice(0, MAX_LENGTH).replace(/-$/, '');
}
