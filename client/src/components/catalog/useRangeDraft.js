import { useEffect, useState } from 'react';
import { useDebounce } from '../../hooks/useDebounce.js';

// Скільки повзунок має простояти, щоб значення пішло в адресу (і на сервер)
const COMMIT_DELAY = 400;

function sameRanges(a, b) {
  return a.maxTime === b.maxTime && a.kcalMin === b.kcalMin && a.kcalMax === b.kcalMax;
}

// Чернетка повзунків часу й калорій: поки повзунок тягнуть, значення живе тут, а в адресу
// його пише onCommit, коли рука зупинилась на 400 мс. ranges — значення з адреси (useMemo)
export function useRangeDraft(ranges, onCommit) {
  const [draft, setDraft] = useState(ranges);
  const [source, setSource] = useState(ranges);

  // Новий об'єкт ranges означає, що адреса змінилась («назад», «Скинути все»), навіть якщо
  // числа ті самі. Тоді чернетка стає на адресу, і відкладений запис уже не спрацює.
  // Оновлюємо стан під час рендера, а не в ефекті: так повзунки не блимають старим значенням
  if (source !== ranges) {
    setSource(ranges);
    setDraft(ranges);
  }

  // «Назад» і «вперед» міняють адресу одразу, а React Router оновлює сторінку трохи згодом
  // (переходом). Чернетку повертаємо на адресу вже зараз, щоб таймер не встиг її записати
  useEffect(() => {
    const discard = () => setDraft(source);
    window.addEventListener('popstate', discard);
    return () => window.removeEventListener('popstate', discard);
  }, [source]);

  const settled = useDebounce(draft, COMMIT_DELAY);

  // settled === draft — чернетка вже не змінюється; якщо вона відрізняється від адреси, записуємо.
  // Після зовнішньої зміни адреси settled ще тримає старе значення, тож назад його не запишемо
  useEffect(() => {
    if (settled === draft && !sameRanges(settled, ranges)) onCommit(settled);
  }, [settled, draft, ranges, onCommit]);

  return [draft, setDraft];
}
