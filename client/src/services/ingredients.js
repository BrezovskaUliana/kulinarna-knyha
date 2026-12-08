import { api } from './api.js';
import { cached, clearCache } from './cache.js';

// Стільки назв чи id сервер приймає в одному запиті; стільки ж записів уміщає одна сторінка
const BATCH_SIZE = 48;

// Будь-яка зміна довідника очищає збережені відповіді про продукти
const forgetIngredients = clearCache('ingredients');

// names і ids — масиви: api.js з'єднує їх комами
export const getIngredients = ({ q, group, names, ids, page, limit } = {}, options) =>
  api.get('/ingredients', { q, group, names, ids, page, limit }, options);

// Продукти за точними назвами (до 48) одним запитом. Відповідь спільна для всіх компонентів:
// магніти холодильника потрібні і головній, і сторінці «Що приготувати»
export const getIngredientsByNames = (names, options) =>
  cached(
    `ingredients?names=${names.join(',')}`,
    () => getIngredients({ names, limit: BATCH_SIZE }),
    options?.signal,
  );

// Продукти за id — по 48 за запит, тож зазвичай це один запит. Повертає знайдені записи:
// id, якого в довіднику немає, у відповіді просто немає
export async function getIngredientsByIds(ids, options) {
  const requests = [];
  for (let start = 0; start < ids.length; start += BATCH_SIZE) {
    const batch = ids.slice(start, start + BATCH_SIZE);
    requests.push(getIngredients({ ids: batch, limit: BATCH_SIZE }, options));
  }
  const pages = await Promise.all(requests);
  return pages.flatMap((page) => page.items);
}

export const getIngredient = (id, options) => api.get(`/ingredients/${id}`, undefined, options);

export const createIngredient = (data) => api.post('/ingredients', data).then(forgetIngredients);

export const updateIngredient = (id, data) =>
  api.patch(`/ingredients/${id}`, data).then(forgetIngredients);

export const deleteIngredient = (id) => api.delete(`/ingredients/${id}`).then(forgetIngredients);
