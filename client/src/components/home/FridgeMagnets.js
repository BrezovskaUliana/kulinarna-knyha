import { getIngredients } from '../../services/ingredients.js';

// Магніти холодильника на головній: назва продукту в довіднику, короткий підпис, колір і нахил
// увімкненого магніта. Нахил не більший за 2°, щоб підпис легко читався. Перші шість продуктів
// уже «лежать у холодильнику», коли сторінка відкривається
export const MAGNETS = [
  { name: 'яйця курячі', label: 'яйця', on: true, tone: 'bg-lemon', tilt: -2 },
  { name: 'картопля', label: 'картопля', on: true, tone: 'bg-apricot', tilt: 2 },
  { name: 'цибуля ріпчаста', label: 'цибуля', on: true, tone: 'bg-lilac', tilt: -1.5 },
  { name: 'борошно пшеничне', label: 'борошно', on: true, tone: 'bg-mint', tilt: 2 },
  { name: 'сметана', label: 'сметана', on: true, tone: 'bg-pink', tilt: -2 },
  { name: 'олія соняшникова', label: 'соняшникова олія', on: true, tone: 'bg-lime', tilt: 1.5 },
  { name: 'сир кисломолочний', label: 'кисломолочний сир', tone: 'bg-sky', tilt: -2 },
  { name: 'масло вершкове', label: 'вершкове масло', tone: 'bg-lemon', tilt: 2 },
  { name: 'цукор', label: 'цукор', tone: 'bg-pink', tilt: -2 },
  { name: 'молоко', label: 'молоко', tone: 'bg-sky', tilt: 2 },
  { name: 'помідори', label: 'помідори', tone: 'bg-coral', tilt: -1.5 },
  { name: 'часник', label: 'часник', tone: 'bg-mint', tilt: 2 },
  { name: 'філе куряче', label: 'куряче філе', tone: 'bg-apricot', tilt: -2 },
];

// id кожного продукту з довідника: усі запити йдуть паралельно й скасовуються одним сигналом.
// Пошук повертає й схожі назви («цукор ванільний»), тому беремо точний збіг без урахування
// регістру; продукту, якого в довіднику немає, на холодильнику просто не буде
export async function loadMagnets(signal) {
  const pages = await Promise.all(
    MAGNETS.map((magnet) => getIngredients({ q: magnet.name, limit: 10 }, { signal })),
  );
  return MAGNETS.flatMap((magnet, index) => {
    const wanted = magnet.name.toLocaleLowerCase('uk');
    const found = pages[index].items.find((item) => item.name.toLocaleLowerCase('uk') === wanted);
    return found ? [{ ...magnet, id: found.id }] : [];
  });
}
