import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import RatingInput from './RatingInput.jsx';

function ControlledRating({ onChange }) {
  const [value, setValue] = useState(0);
  return (
    <RatingInput
      value={value}
      onChange={(next) => {
        setValue(next);
        onChange(next);
      }}
    />
  );
}

describe('RatingInput', () => {
  it('sets the rating by clicking a star and changes it with arrow keys', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<ControlledRating onChange={onChange} />);

    await user.click(screen.getByRole('radio', { name: '4 зірки' }));
    expect(onChange).toHaveBeenLastCalledWith(4);

    await user.keyboard('{ArrowRight}');
    expect(onChange).toHaveBeenLastCalledWith(5);
    expect(screen.getByRole('radio', { name: '5 зірок' })).toBeChecked();

    await user.keyboard('{ArrowLeft}{ArrowLeft}');
    expect(onChange).toHaveBeenLastCalledWith(3);
    expect(screen.getByRole('radio', { name: '3 зірки' })).toBeChecked();
  });
});
