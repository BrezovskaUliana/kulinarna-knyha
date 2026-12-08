import { useLayoutEffect, useRef } from 'react';
import { usePrefersReducedMotion } from './usePrefersReducedMotion.js';

// Блок з'являється, коли до нього докрутили. Хук повертає ref для елемента, який
// рендерить той самий компонент. «Драбинку» задає змінна --d: style={{ '--d': index }}
export function useReveal() {
  const ref = useRef(null);
  const reducedMotion = usePrefersReducedMotion();

  // Клас reveal-pending (прозорість 0) ставимо лише після монтування, а не в розмітці:
  // без JS, на знімках екрана й до запуску скриптів вміст видно. useLayoutEffect спрацьовує
  // до відмальовування, тож блок не встигає блимнути видимим і зникнути
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element || reducedMotion || typeof IntersectionObserver === 'undefined') return;

    element.classList.add('reveal-pending');
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        element.classList.replace('reveal-pending', 'reveal-in');
        observer.unobserve(element);
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
    );
    observer.observe(element);

    return () => {
      observer.disconnect();
      element.classList.remove('reveal-pending');
    };
  }, [reducedMotion]);

  return ref;
}
