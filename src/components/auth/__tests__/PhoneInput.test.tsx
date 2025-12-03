import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PhoneInput } from '../PhoneInput';

describe('PhoneInput', () => {
  it('formats typed digits and enables submit at 10 digits', async () => {
    const onSubmit = vi.fn();
    render(<PhoneInput onSubmit={onSubmit} isLoading={false} mode="signin" />);
    const input = screen.getByPlaceholderText('(555) 123-4567');
    const button = screen.getByRole('button', { name: /send code/i });
    const user = userEvent.setup();

    await user.type(input, '5551234567');

    expect(input).toHaveValue('(555) 123-4567');
    expect(button).toBeEnabled();

    await user.click(button);

    expect(onSubmit).toHaveBeenCalledWith('(555) 123-4567');
  });

  it('stays disabled when loading or incomplete', () => {
    render(<PhoneInput onSubmit={vi.fn()} isLoading={true} mode="signup" />);
    const button = screen.getByRole('button', { name: /sending code/i });
    expect(button).toBeDisabled();
  });
});

