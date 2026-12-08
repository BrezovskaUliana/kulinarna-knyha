import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Stepper from './Stepper.jsx';

function Servings() {
  const [servings, setServings] = useState(1);
  return <Stepper value={servings} onChange={setServings} baseValue={4} />;
}

describe('Stepper', () => {
  it('stops at one serving and announces the new count with the scale factor', async () => {
    const user = userEvent.setup();
    render(<Servings />);

    expect(screen.getByRole('button', { name: 'Зменшити кількість порцій' })).toBeDisabled();
    expect(screen.getByRole('status')).toBeEmptyDOMElement();

    await user.click(screen.getByRole('button', { name: 'Збільшити кількість порцій' }));

    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('2 порції');
    expect(screen.getByText('×0,5 від рецепта')).toBeInTheDocument();
  });
});
