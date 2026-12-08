import { useSearchParams } from 'react-router';

// Куди повернути після входу чи реєстрації (?next=/favorites): приймаємо лише шлях на цьому ж сайті,
// що починається з одного «/». «//evil.com», «/\evil.com», табуляція й переведення рядка (браузер їх
// викидає) та повні адреси (https://…, javascript:…) відкидаються — тоді головна
export function safeNextPath(value) {
  if (typeof value !== 'string' || !value.startsWith('/')) return '/';
  if (value[1] === '/' || value[1] === '\\' || /[\t\n\r]/.test(value)) return '/';
  return value;
}

// Безпечна адреса повернення з поточного рядка запиту
export function useNextPath() {
  const [searchParams] = useSearchParams();
  return safeNextPath(searchParams.get('next'));
}
