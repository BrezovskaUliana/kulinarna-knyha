import { useEffect, useEffectEvent, useState } from 'react';
import { loadMagnets } from '../home/FridgeMagnets.js';
import { useAsync } from '../../hooks/useAsync.js';
import { getIngredient } from '../../services/ingredients.js';

// Кольори й нахили магнітів, доданих понад стартовий набір: колір за номером магніта,
// нахил по черзі в різні боки й не більший за 2°, щоб підпис легко читався
const TONES = [
  'bg-lemon',
  'bg-lime',
  'bg-sky',
  'bg-pink',
  'bg-tangerine',
  'bg-lilac',
  'bg-mint',
  'bg-apricot',
];
const TILTS = [-2, 1.5, -1.5, 2];

// Магніти холодильника: стартові продукти з головної плюс ті, що додали пошуком або що прийшли
// в адресі (?have=…). Назву продукту з адреси, якого немає серед стартових, беремо з довідника;
// id, якого в довіднику немає (404), сторінка прибирає з адреси через onMissing(ids).
// Повертає магніти, стан завантаження й помилки, повтор, remember(product) — запам'ятати
// продукт, знайдений пошуком, і forget() — прибрати всі додані магніти
export function useFridgeMagnets(have, onMissing) {
  const starters = useAsync(loadMagnets);
  // Додані продукти { id, name } у порядку появи. name: null — продукту немає в довіднику:
  // такий магніт не показуємо, але й удруге не питаємо
  const [extras, setExtras] = useState([]);
  // id через кому, назви яких не вдалося завантажити (мережа, сервер); '' — помилки немає
  const [failedKey, setFailedKey] = useState('');
  const reportMissing = useEffectEvent(onMissing);

  const starterList = starters.data ?? [];
  const starterIds = starterList.map((magnet) => magnet.id);
  const knownIds = [...starterIds, ...extras.map((product) => product.id)];
  // Невідомі id шукаємо, лише коли стартові магніти вже є: серед них може бути продукт з адреси
  const ready = !starters.loading && !starters.error;
  const unknownKey = ready ? have.filter((id) => !knownIds.includes(id)).join(',') : '';

  // Назви невідомих продуктів — паралельними запитами, які скасовуються, коли набір невідомих
  // змінився або сторінку закрили. Набір, що вже не завантажився, повторюємо лише на прохання
  useEffect(() => {
    if (unknownKey === '' || unknownKey === failedKey) return;
    const controller = new AbortController();
    const ids = unknownKey.split(',').map(Number);

    Promise.allSettled(ids.map((id) => getIngredient(id, { signal: controller.signal }))).then(
      (results) => {
        if (controller.signal.aborted) return;
        const looked = [];
        const failed = [];
        results.forEach((result, index) => {
          const id = ids[index];
          if (result.status === 'fulfilled') looked.push({ id, name: result.value.name });
          else if (result.reason?.status === 404) looked.push({ id, name: null });
          else failed.push(id);
        });
        // Поки йшли запити, продукт могли вже додати пошуком — двічі його не записуємо
        setExtras((previous) => [
          ...previous,
          ...looked.filter((product) => !previous.some((item) => item.id === product.id)),
        ]);
        setFailedKey(failed.join(','));
        const missing = looked.filter((product) => product.name === null);
        if (missing.length > 0) reportMissing(missing.map((product) => product.id));
      },
    );

    return () => controller.abort();
  }, [unknownKey, failedKey]);

  const magnets = [
    ...starterList,
    ...extras
      .filter((product) => product.name !== null && !starterIds.includes(product.id))
      .map((product, index) => ({
        id: product.id,
        name: product.name,
        label: product.name,
        tone: TONES[index % TONES.length],
        tilt: TILTS[index % TILTS.length],
      })),
  ];

  // Продукт, знайдений пошуком, стає магнітом у кінці списку. Якщо він уже є, лишається
  // на своєму місці (лише отримує назву, коли раніше його не знайшли в довіднику)
  function remember(product) {
    const known = { id: product.id, name: product.name };
    setExtras((previous) =>
      previous.some((item) => item.id === known.id)
        ? previous.map((item) => (item.id === known.id ? known : item))
        : [...previous, known],
    );
  }

  function forget() {
    setExtras([]);
    setFailedKey('');
  }

  const lookupPending = unknownKey !== '' && unknownKey !== failedKey;
  const lookupFailed = unknownKey !== '' && unknownKey === failedKey;

  return {
    magnets,
    loading: starters.loading || lookupPending,
    error: Boolean(starters.error) || lookupFailed,
    retry: starters.error ? starters.reload : () => setFailedKey(''),
    remember,
    forget,
  };
}
