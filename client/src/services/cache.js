// Спільні відповіді сервера для даних, які на сторінці потрібні кільком компонентам одразу
// (категорії, магніти холодильника). Без кешу кожен компонент робив свій запит, тож сторінка
// надсилала на сервер зайві запити, а безкоштовні хостинги можуть обмежувати їх з однієї адреси.
// Відповідь живе до перезавантаження сторінки, а після успішної зміни через сервіси її запис
// очищається (clearCache), тож людина одразу бачить свою зміну
const entries = new Map();

// Чекає на спільний запит, доки сигнал викликача не скасовано. Скасування лише перестає чекати
// і, як у fetch, завершується AbortError; для інших викликачів запит триває далі
function waitUnlessAborted(promise, signal) {
  if (!signal) return promise;
  if (signal.aborted) return Promise.reject(signal.reason);
  return new Promise((resolve, reject) => {
    const stop = () => reject(signal.reason);
    signal.addEventListener('abort', stop, { once: true });
    promise.then(resolve, reject).finally(() => signal.removeEventListener('abort', stop));
  });
}

// Відповідь за ключем: перший виклик робить запит load(), решта чекають на той самий.
// Невдалий запит не запам'ятовується, тож повтор іде на сервер. Кожен викликач отримує власну
// копію даних: сортування чи зміна масиву на місці не зіпсує відповідь для інших
export function cached(key, load, signal) {
  let entry = entries.get(key);
  if (!entry) {
    entry = load();
    entries.set(key, entry);
    entry.catch(() => {
      if (entries.get(key) === entry) entries.delete(key);
    });
  }
  return waitUnlessAborted(entry, signal).then((data) => structuredClone(data));
}

// Функція для .then() після успішного запису: прибирає записи, ключ яких починається з prefix,
// і передає відповідь сервера далі без змін
export function clearCache(prefix) {
  return (result) => {
    for (const key of entries.keys()) {
      if (key.startsWith(prefix)) entries.delete(key);
    }
    return result;
  };
}
