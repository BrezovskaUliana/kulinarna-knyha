import Marquee from '../ui/Marquee.jsx';

// Обидві стрічки ширші за екран на 8 % і зсунуті вліво на 4 %, щоб після нахилу їхні кінці
// не було видно. Чорна лежить над лаймовою; нахил ±2° — текст стрічок читають і клацають.
// За такого нахилу стрічки розходяться повільно, тож на вужчому екрані лаймова опускається
// нижче, і її текст видно з-під чорної щонайменше від середини екрана праворуч:
// від 1440 px — 54 px, як у макеті, до 1000 px — 90 px, між ними плавно; до 640 px — 66 px
const STRIP = 'absolute -left-[4%] w-[108%]';
const INK_STRIP = 'top-[46px] z-2 -rotate-2 max-sm:top-[30px]';
const LIME_STRIP = 'top-[clamp(54px,172px_-_8.2vw,90px)] z-1 rotate-2 max-sm:top-[66px]';
// Висота блока росте разом із відступом лаймової стрічки, щоб під нею лишалося ~25–30 px
const BAND = 'h-[clamp(170px,254px_-_5.9vw,196px)] max-sm:h-[148px]';

// Порожня стрічка (дані ще вантажаться або не завантажилися) такої ж висоти, як Marquee
// з пунктами: рядок тексту, його відступи 2 × 12 px (на вузькому екрані 2 × 14 px),
// відступи стрічки 2 × 4 px (на вузькому — без них) і рамки 2 × 3 px
const EMPTY_STRIP = 'h-[calc(1.45rem+38px)] border-y-3 border-ink max-sm:h-[calc(1.05rem+34px)]';
const EMPTY_TONES = { ink: 'bg-ink', lime: 'bg-lime' };

// Один набір пунктів має бути ширшим за стрічку, інакше в петлі видно порожнечу.
// Ширину оцінюємо в літерах: пункт — це його назва плюс приблизно 4 літери на зірочку
// й проміжки. 140 таких літер вистачає навіть для екрана завширшки 2560 px
const MIN_LETTERS = 140;

// Повторює пункти, доки їх не стане досить; копії отримують власні ключі
function fillStrip(items) {
  const letters = items.reduce((sum, item) => sum + item.label.length + 4, 0);
  const copies = Math.ceil(MIN_LETTERS / letters);
  return Array.from({ length: copies }, (_, copy) =>
    items.map((item) => (copy === 0 ? item : { ...item, key: `${item.key}-${copy}` })),
  ).flat();
}

function Strip({ items, tone, reverse = false, label, className }) {
  if (items.length === 0) {
    return (
      <div
        aria-hidden="true"
        className={`${STRIP} ${EMPTY_STRIP} ${EMPTY_TONES[tone]} ${className}`}
      />
    );
  }
  return (
    <Marquee
      items={fillStrip(items)}
      tone={tone}
      reverse={reverse}
      label={label}
      className={`${STRIP} ${className}`}
    />
  );
}

// Дві схрещені біжучі стрічки під першим екраном: чорна — назви найкращих рецептів,
// лаймова (рухається в інший бік) — категорії й «Що приготувати з того, що є».
// Висота блока залежить лише від ширини екрана, а все, що виходить за його межі, обрізано,
// тож сторінка не прокручується вбік і не стрибає, коли дані з’являються
export default function HomeMarquees({ recipes, categories }) {
  const recipeItems = recipes.map((recipe) => ({
    key: `recipe-${recipe.id}`,
    label: recipe.title,
    to: `/recipes/${recipe.slug}`,
  }));

  const categoryItems =
    categories.length === 0
      ? []
      : [
          ...categories.map((category) => ({
            key: `category-${category.id}`,
            label: category.name,
            to: `/recipes?category=${category.slug}`,
          })),
          { key: 'what-to-cook', label: 'Що приготувати з того, що є', to: '/what-to-cook' },
        ];

  return (
    <div className={`relative isolate -mt-1.5 overflow-hidden ${BAND}`}>
      <Strip items={recipeItems} tone="ink" label="Рецепти" className={INK_STRIP} />
      <Strip items={categoryItems} tone="lime" reverse label="Категорії" className={LIME_STRIP} />
    </div>
  );
}
