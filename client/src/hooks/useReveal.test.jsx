import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { useReveal } from './useReveal.js';

function Section() {
  const ref = useReveal();
  return (
    <section ref={ref} data-testid="section">
      Популярні рецепти
    </section>
  );
}

// matchMedia, що відповідає системному налаштуванню «Зменшити рух»
function stubReducedMotion(reduce) {
  vi.stubGlobal('matchMedia', (query) => ({
    matches: reduce && query === '(prefers-reduced-motion: reduce)',
    media: query,
    addEventListener() {},
    removeEventListener() {},
  }));
}

describe('useReveal', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('never hides the block when the user asks for reduced motion', () => {
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );

    stubReducedMotion(true);
    const { unmount } = render(<Section />);
    expect(screen.getByTestId('section')).not.toHaveClass('reveal-pending');
    unmount();

    stubReducedMotion(false);
    render(<Section />);
    expect(screen.getByTestId('section')).toHaveClass('reveal-pending');
  });
});
