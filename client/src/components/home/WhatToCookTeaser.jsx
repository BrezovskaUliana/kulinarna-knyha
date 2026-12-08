import { useCallback, useState } from 'react';
import ErrorState from '../ui/ErrorState.jsx';
import SectionHeader from '../ui/SectionHeader.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { useDebounce } from '../../hooks/useDebounce.js';
import { getWhatToCook } from '../../services/recipes.js';
import FridgeCard from './FridgeCard.jsx';
import { loadMagnets } from './FridgeMagnets.js';
import MatchList from './MatchList.jsx';

// Розділ «02 Що приготувати з того, що є»: холодильник із магнітами-продуктами і три страви,
// які з них найкраще виходять. Запити робить сам: продукти з довідника й підбір рецептів
export default function WhatToCookTeaser() {
  const magnetsRequest = useAsync(loadMagnets);
  const magnets = magnetsRequest.data ?? [];

  // null — набір ще ніхто не міняв, тож у холодильнику продукти, увімкнені за замовчуванням
  const [picked, setPicked] = useState(null);
  const defaultIds = magnets.filter((magnet) => magnet.on).map((magnet) => magnet.id);
  const pickedIds = picked ?? defaultIds;
  // id у порядку магнітів: той самий набір завжди дає той самий запит
  const selectedIds = magnets
    .filter((magnet) => pickedIds.includes(magnet.id))
    .map((magnet) => magnet.id);

  function toggle(id) {
    setPicked((previous) => {
      const current = previous ?? defaultIds;
      return current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
    });
  }

  // Підбір запитуємо через 300 мс після останнього клацання. Коли набір змінюється,
  // useAsync скасовує попередній запит, тож запізніла відповідь старий набір не покаже
  const haveKey = selectedIds.join(',');
  const requestedKey = useDebounce(haveKey);
  const loadMatches = useCallback(
    (signal) =>
      requestedKey === ''
        ? Promise.resolve([])
        : getWhatToCook({ have: requestedKey.split(',').map(Number) }, { signal }),
    [requestedKey],
  );
  const matchesRequest = useAsync(loadMatches);
  const matchesLoading =
    magnetsRequest.loading ||
    (selectedIds.length > 0 && (haveKey !== requestedKey || matchesRequest.loading));

  return (
    <section
      aria-labelledby="cook-title"
      className="border-y-3 border-ink bg-dots-sky py-[clamp(64px,8.4vw,120px)]"
    >
      <div className="page-container">
        <SectionHeader
          number={2}
          numberTone="pink"
          title="Що приготувати"
          highlight="з того, що є"
          squiggleTone="lemon"
          note="відкрий холодильник і тицяй на магніти"
          id="cook-title"
        />
        {magnetsRequest.error ? (
          <ErrorState
            headingLevel={3}
            title="Не вдалося відкрити холодильник"
            message="Список продуктів не завантажився. Перевірте з’єднання та спробуйте ще раз."
            onRetry={magnetsRequest.reload}
          />
        ) : (
          <div className="grid grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] items-start gap-10 max-lg:grid-cols-1">
            <FridgeCard
              magnets={magnets}
              selectedIds={selectedIds}
              loading={magnetsRequest.loading}
              onToggle={toggle}
            />
            <MatchList
              selectedIds={selectedIds}
              results={matchesRequest.data ?? []}
              loading={matchesLoading}
              error={matchesRequest.error}
              onRetry={matchesRequest.reload}
            />
          </div>
        )}
      </div>
    </section>
  );
}
