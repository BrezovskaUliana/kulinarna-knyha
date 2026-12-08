import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import CoverageBar from './CoverageBar.jsx';

describe('CoverageBar', () => {
  it('colours the fill by coverage: lime from 90 %, lemon from 60 %, tangerine below', () => {
    const { rerender } = render(<CoverageBar value={95} />);
    const meter = screen.getByRole('meter', { name: 'Є інгредієнтів' });
    expect(meter).toHaveAttribute('aria-valuenow', '95');
    expect(meter.querySelector('.stripes')).toHaveClass('text-lime');

    rerender(<CoverageBar value={60} />);
    expect(meter).toHaveAttribute('aria-valuenow', '60');
    expect(meter.querySelector('.stripes')).toHaveClass('text-lemon');

    rerender(<CoverageBar value={59} />);
    expect(meter).toHaveAttribute('aria-valuenow', '59');
    expect(meter.querySelector('.stripes')).toHaveClass('text-tangerine');
  });
});
