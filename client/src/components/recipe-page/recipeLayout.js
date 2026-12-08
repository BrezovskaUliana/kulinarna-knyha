// Сітка картки рецепта для сторінки й заглушки: від 1000 px дві колонки (ліворуч фото й цінність,
// праворуч назва, опис, інгредієнти), кроки внизу. Вужче — одна колонка: обгортки розчиняються
// (display: contents), блоки йдуть за grid-template-areas, відстані задають їхні власні відступи
export const PAPER_CARD =
  "relative grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-x-14 gap-y-11 rounded-[32px] border-3 border-ink bg-paper p-[clamp(22px,3.6vw,52px)] shadow-xl max-lg:grid-cols-1 max-lg:gap-y-0 max-lg:[grid-template-areas:'title'_'photo'_'about'_'ingredients'_'nutrition'_'steps'] max-sm:rounded-card max-sm:px-4 max-sm:pt-[18px] max-sm:pb-6 max-sm:shadow-[8px_8px_0_var(--color-ink)] print:border-0 print:p-0";

export const MAIN_COLUMN = 'col-start-2 row-start-1 min-w-0 max-lg:contents';

export const MEDIA_COLUMN = 'col-start-1 row-start-1 min-w-0 max-lg:contents';

// Місця блоків в одній колонці (див. PAPER_CARD)
export const TITLE_AREA = 'max-lg:[grid-area:title]';
export const ABOUT_AREA = 'max-lg:[grid-area:about]';
export const INGREDIENTS_AREA = 'max-lg:[grid-area:ingredients]';
export const NUTRITION_AREA = 'max-lg:[grid-area:nutrition]';

// Фото в одній колонці стоїть одразу під назвою, не ширше 560 px. Відступ згори лишає місце
// для наліпки з часом, що виступає над фото, і для сердечка (HEART_ON_PHOTO)
export const PHOTO_ITEM =
  'mt-5 max-lg:mt-14 max-lg:max-w-[560px] max-lg:[grid-area:photo] max-sm:mt-12';

// На телефоні сердечко з блока назви переїжджає на лівий верхній кут фото, а рядок рейтингу займає всю ширину.
// Фото відступає від блока на 48 px (PHOTO_ITEM), тож сердечко на 32 px нижче блока заходить на фото на 16 px.
// Місце в сітці назви скинуто: відлік іде від усієї сітки назви, а не від її клітинки
export const HEART_ON_PHOTO =
  'max-sm:absolute max-sm:top-[calc(100%+32px)] max-sm:-left-2 max-sm:z-4 max-sm:[grid-area:auto]';

export const STEPS_ROW = 'col-span-2 max-lg:mt-11 max-lg:[grid-area:steps] max-sm:mt-[34px]';

// Заголовок блока картки: «Інгредієнти», «Як готувати», «Відгуки»
export const BLOCK_TITLE = 'text-[1.5rem] leading-[1.1] tracking-[-0.03em] max-sm:text-[1.3rem]';

// Порції в знахідному відмінку: «на 1 порцію», «на 2 порції», «на 5 порцій»
export const SERVINGS_ACCUSATIVE = ['порцію', 'порції', 'порцій'];
