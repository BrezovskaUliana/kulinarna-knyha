import { useSyncExternalStore } from 'react';

const QUERY = '(prefers-reduced-motion: reduce)';

// Підписка на зміну системного налаштування «Зменшити рух»
function subscribe(onChange) {
  if (typeof window.matchMedia !== 'function') return () => {};
  const media = window.matchMedia(QUERY);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

function getSnapshot() {
  return typeof window.matchMedia === 'function' && window.matchMedia(QUERY).matches;
}

// true, якщо користувач попросив систему зменшити рух; без matchMedia — false
export function usePrefersReducedMotion() {
  return useSyncExternalStore(subscribe, getSnapshot);
}
