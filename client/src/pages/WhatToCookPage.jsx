import { useCallback, useRef } from 'react';
import { useSearchParams } from 'react-router';
import FridgeCard from '../components/home/FridgeCard.jsx';
import ErrorState from '../components/ui/ErrorState.jsx';
import SectionHeader from '../components/ui/SectionHeader.jsx';
import CookResults from '../components/what-to-cook/CookResults.jsx';
import CookSpotlight from '../components/what-to-cook/CookSpotlight.jsx';
import FridgeControls from '../components/what-to-cook/FridgeControls.jsx';
import { parseHave, parseMin, writeCookParams } from '../components/what-to-cook/cookParams.js';
import { useFridgeMagnets } from '../components/what-to-cook/useFridgeMagnets.js';
import { useAsync } from '../hooks/useAsync.js';
import { useDebounce } from '../hooks/useDebounce.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { useReveal } from '../hooks/useReveal.js';
import { getWhatToCook } from '../services/recipes.js';
import { pluralize } from '../utils/format.js';

// Наліпка над карткою керування; програма зчитування оголошує її після кожної зміни
function headline(status, count) {
  if (status === 'loading') return 'Підбираємо страви…';
  if (status === 'found') {
    return `Підібрали ${count} ${pluralize(count, ['страву', 'страви', 'страв'])} під твій набір`;
  }
  return 'Поки нічого не підібрали';
}

// «Що приготувати з того, що є»: холодильник з магнітами-продуктами, пошук продукту, поріг
// збігу й страви, для яких удома є достатньо продуктів. Набір і поріг зберігаються в адресі
// (?have=1,2,3&min=30), тож після перезавантаження сторінка показує те саме
export default function WhatToCookPage() {
  useDocumentTitle('Що приготувати');
  const [searchParams, setSearchParams] = useSearchParams();
  const have = parseHave(searchParams.get('have'));
  const min = parseMin(searchParams.get('min'));
  const inputRef = useRef(null);
  const controlsRef = useReveal();

  // Кожна зміна замінює поточний запис історії: «Назад» веде зі сторінки, а не по клацаннях
  function update(nextHave, nextMin = min) {
    setSearchParams((params) => writeCookParams(params, nextHave, nextMin), { replace: true });
  }

  // Продукти, яких немає в довіднику, прибираємо з адреси
  const fridge = useFridgeMagnets(have, (missingIds) =>
    update(have.filter((id) => !missingIds.includes(id))),
  );

  function changeMin(nextMin) {
    update(have, nextMin);
  }

  function toggle(id) {
    update(have.includes(id) ? have.filter((item) => item !== id) : [...have, id]);
  }

  // Знайдений пошуком продукт лягає в холодильник уже увімкненим
  function add(product) {
    fridge.remember(product);
    update([...have, product.id]);
  }

  // Кнопка очищення стає неактивною й втрачає фокус, тож повертаємо його в поле пошуку
  function clear() {
    fridge.forget();
    update([]);
    inputRef.current?.focus();
  }

  // Підбір запитуємо через 300 мс після останньої зміни набору чи порогу; новий запит
  // скасовує попередній (це робить useAsync). id сортуємо: той самий набір — той самий запит
  const wanted =
    have.length > 0 ? JSON.stringify({ have: [...have].sort((a, b) => a - b), min }) : '';
  const requested = useDebounce(wanted, 300);
  const loadMatches = useCallback(
    (signal) => {
      if (requested === '') return Promise.resolve([]);
      const query = JSON.parse(requested);
      return getWhatToCook({ have: query.have, minCoverage: query.min / 100 }, { signal });
    },
    [requested],
  );
  const matches = useAsync(loadMatches);
  const results = matches.data ?? [];

  let status;
  if (have.length === 0) status = 'empty';
  else if (wanted !== requested || matches.loading) status = 'loading';
  else if (matches.error) status = 'error';
  else status = results.length > 0 ? 'found' : 'none';

  return (
    <>
      {/* Верхня смуга в блакитний горошок заходить під липку шапку, як на головній.
          z-1 тримає список підказок пошуку над картками результатів */}
      <section
        aria-labelledby="cook-title"
        className="relative z-1 -mt-(--header-h) border-b-3 border-ink bg-dots-sky pt-(--header-h)"
      >
        <div className="page-container pt-[clamp(24px,3.6vw,48px)] pb-[clamp(64px,8.4vw,120px)]">
          <SectionHeader
            headingLevel={1}
            number={1}
            numberTone="pink"
            title="Що приготувати"
            highlight="з того, що є"
            squiggleTone="lemon"
            note="відкрий холодильник і тицяй на магніти"
            id="cook-title"
          />
          {/* Невидимий заголовок тримає порядок h1 → h2 → h3: у холодильника й у місця під
              карткою керування заголовки h3 */}
          <h2 className="sr-only">Холодильник і підбір страв</h2>

          <div className="grid grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] items-start gap-10 max-lg:grid-cols-1">
            {fridge.error ? (
              <ErrorState
                headingLevel={3}
                title="Не вдалося відкрити холодильник"
                message="Список продуктів не завантажився. Перевірте з’єднання та спробуйте ще раз."
                onRetry={fridge.retry}
              />
            ) : (
              <FridgeCard
                magnets={fridge.magnets}
                selectedIds={have}
                loading={fridge.loading}
                onToggle={toggle}
              />
            )}

            {/* Права колонка: підсумок, картка керування й під нею найкращий збіг або стан підбору */}
            <div ref={controlsRef} style={{ '--d': 1 }}>
              <p
                aria-live="polite"
                style={{ '--tilt': '-1.5deg' }}
                className="tilt mb-2 inline-block rounded-tag bg-ink px-[1em] py-[0.55em] font-display text-[1.05rem] leading-[1.2] font-extrabold text-lemon max-sm:text-[0.92rem]"
              >
                {headline(status, results.length)}
              </p>
              <FridgeControls
                selectedIds={have}
                min={min}
                onAdd={add}
                onMinChange={changeMin}
                onClear={clear}
                inputRef={inputRef}
              />
              <CookSpotlight
                status={status}
                match={results[0]}
                min={min}
                onRetry={matches.reload}
                onMinChange={changeMin}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Розділ з усіма стравами — лише під час підбору й коли є що показати */}
      {(status === 'loading' || status === 'found') && (
        <CookResults loading={status === 'loading'} results={results} />
      )}
    </>
  );
}
