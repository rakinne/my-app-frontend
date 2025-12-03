import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CodeVerification } from '../CodeVerification';

describe('CodeVerification', () => {
  it('enforces 6-digit code and submits when ready', async () => {
    const onSubmit = vi.fn();
    render(
      <CodeVerification
        phoneNumber="(555) 123-4567"
        onSubmit={onSubmit}
        onBack={vi.fn()}
        isLoading={false}
      />,
    );
    const input = screen.getByPlaceholderText('000000');
    const button = screen.getByRole('button', { name: /verify/i });
    const user = userEvent.setup();

    await user.type(input, '1234567');

    expect(input).toHaveValue('123456');
    expect(button).toBeEnabled();

    await user.click(button);

    expect(onSubmit).toHaveBeenCalledWith('123456');
  });

  it('invokes back handler when clicking Back', async () => {
    const onBack = vi.fn();
    render(
      <CodeVerification
        phoneNumber="(555) 123-4567"
        onSubmit={vi.fn()}
        onBack={onBack}
        isLoading={false}
      />,
    );
    const backButton = screen.getByRole('button', { name: /back/i });
    await userEvent.click(backButton);
    expect(onBack).toHaveBeenCalled();
  });
});

