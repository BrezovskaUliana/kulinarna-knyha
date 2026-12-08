import Icon from '../icons/Icon.jsx';
import { energyShare } from '../../utils/energyShare.js';
import { formatKcal, formatNumber, pluralize } from '../../utils/format.js';
import { NUTRITION_AREA, SERVINGS_ACCUSATIVE } from './recipeLayout.js';

// Білки, жири й вуглеводи завжди з одним знаком після коми: «18,5», «7,0»
const gramsFormat = new Intl.NumberFormat('uk-UA', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

// Плитки «на 1 порцію»: колір, значок у білому кружечку й підпис
const TILES = [
  { key: 'kcal', fill: 'bg-lemon', label: 'ккал' },
  { key: 'protein', fill: 'bg-sky', letter: 'Б', label: 'білки' },
  { key: 'fat', fill: 'bg-pink', letter: 'Ж', label: 'жири' },
  { key: 'carbs', fill: 'bg-lime', letter: 'В', label: 'вуглеводи' },
];

// Відрізки шкали «звідки беруться калорії» в тих самих кольорах, що й плитки
const SEGMENTS = [
  { key: 'protein', letter: 'Б', name: 'білки', fill: 'bg-sky' },
  { key: 'fat', letter: 'Ж', name: 'жири', fill: 'bg-pink' },
  { key: 'carbs', letter: 'В', name: 'вуглеводи', fill: 'bg-lime' },
];

// Підпис «Б 18%» поміщається у відрізок від 15 % ширини шкали навіть на телефоні
const MIN_LABEL_SHARE = 15;

// Шкала часток енергії. Відрізки виростають з нуля один за одним, а після зміни порцій
// плавно міняють ширину. Вузький відрізок лишається без видимого підпису, але всі частки
// звучать у назві шкали для програм зчитування й видні в підказці під курсором
function EnergyBar({ shares }) {
  const description = SEGMENTS.map(({ key, name }) => `${name} ${shares[key]} %`).join(', ');

  return (
    <div className="screen-only">
      <div
        role="img"
        aria-label={`Частка калорій: ${description}`}
        className="mt-[18px] flex h-10 overflow-hidden rounded-full border-3 border-ink bg-white"
      >
        {SEGMENTS.filter(({ key }) => shares[key] > 0).map(({ key, letter, name, fill }, index) => (
          <span
            key={key}
            title={`${name}: ${shares[key]} %`}
            style={{
              '--p': `${shares[key]}%`,
              width: 'var(--p)',
              animationDelay: `${300 + index * 140}ms`,
            }}
            className={`grid shrink-0 animate-bar place-items-center overflow-hidden font-display text-[0.78rem] leading-none font-extrabold whitespace-nowrap [transition:width_.5s_var(--ease-spring)] not-first:border-l-3 not-first:border-ink ${fill}`}
          >
            {shares[key] >= MIN_LABEL_SHARE && `${letter} ${shares[key]}%`}
          </span>
        ))}
      </div>
      <p className="mt-2 text-right font-hand text-[1.3rem] leading-none font-bold">
        звідки беруться калорії
      </p>
    </div>
  );
}

// Харчова цінність на одну порцію й разом на вибрану кількість порцій. Числа приходять
// зі спільного розрахунку calcNutrition для вже перерахованих інгредієнтів. Продукти,
// які не вдалося перевести в грами, перелічено рукописною приміткою
export default function NutritionPanel({ nutrition, servings }) {
  const { total, perServing, unknown } = nutrition;
  const shares = energyShare(perServing);
  const missing = [...new Set(unknown.map((item) => item.name))];

  return (
    <section aria-labelledby="nutrition-title" className={`mt-10 ${NUTRITION_AREA}`}>
      <div className="mb-3.5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1.5">
        <h2 id="nutrition-title" className="text-[1.25rem] leading-[1.1] tracking-[-0.02em]">
          На 1 порцію
        </h2>
        <p className="text-[0.95rem] leading-[1.3] font-semibold text-ink-soft">
          разом на{' '}
          <b className="font-extrabold text-ink">
            {servings} {pluralize(servings, SERVINGS_ACCUSATIVE)}
          </b>
          : <b className="font-extrabold text-ink">{formatKcal(total.kcal)}</b>
        </p>
      </div>

      <ul className="grid grid-cols-4 gap-3 max-sm:grid-cols-2">
        {TILES.map(({ key, fill, letter, label }) => (
          <li
            key={key}
            className={`flex flex-col items-center gap-1 rounded-tile border-3 border-ink px-1.5 pt-3.5 pb-3 text-center shadow-sm [transition:translate_.25s_var(--ease-spring),rotate_.25s_var(--ease-spring)] hover:-translate-y-1 hover:-rotate-3 ${fill}`}
          >
            <span
              aria-hidden="true"
              className="grid size-7 place-items-center rounded-full border-2 border-ink bg-white font-display text-[0.8rem] leading-none font-black"
            >
              {letter ?? <Icon name="flame" className="size-4" />}
            </span>
            <b className="font-display text-[clamp(1.15rem,1.6vw,1.45rem)] leading-none font-black tracking-[-0.03em] whitespace-nowrap max-lg:text-[1.45rem] max-sm:text-[1.35rem]">
              {key === 'kcal' ? (
                formatNumber(perServing.kcal, 0)
              ) : (
                <>
                  {gramsFormat.format(perServing[key])}
                  <small className="ml-px text-[0.62em] font-extrabold">г</small>
                </>
              )}
            </b>
            <span className="text-[0.8rem] leading-[1.2] font-semibold">{label}</span>
          </li>
        ))}
      </ul>

      {shares && <EnergyBar shares={shares} />}

      {missing.length > 0 && (
        <p className="mt-3 font-hand text-[1.35rem] leading-[1.15] font-bold">
          не враховано: {missing.join(', ')}
        </p>
      )}
    </section>
  );
}
