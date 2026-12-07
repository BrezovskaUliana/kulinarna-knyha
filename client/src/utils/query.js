// Невід'ємне число з рядка запиту; усе інше — undefined
function parseNumber(value) {
  if (value === null || value === '') return undefined;
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : undefined;
}

function parseList(value) {
  return value ? value.split(',').filter(Boolean) : [];
}

function parseIds(value) {
  return parseList(value)
    .map(Number)
    .filter((id) => Number.isInteger(id) && id > 0);
}

export function searchParamsToFilters(searchParams) {
  const page = Number(searchParams.get('page'));
  return {
    q: searchParams.get('q') ?? '',
    category: searchParams.get('category') ?? '',
    include: parseIds(searchParams.get('include')),
    exclude: parseIds(searchParams.get('exclude')),
    maxTime: parseNumber(searchParams.get('maxTime')),
    kcalMin: parseNumber(searchParams.get('kcalMin')),
    kcalMax: parseNumber(searchParams.get('kcalMax')),
    difficulty: parseList(searchParams.get('difficulty')),
    minRating: parseNumber(searchParams.get('minRating')),
    sort: searchParams.get('sort') ?? '',
    page: Number.isInteger(page) && page >= 1 ? page : 1,
  };
}

export function filtersToSearchParams(filters) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (key === 'page' && value === 1) continue;
    const text = Array.isArray(value) ? value.join(',') : value;
    if (text === undefined || text === null || text === '') continue;
    params.set(key, String(text));
  }
  return params;
}
