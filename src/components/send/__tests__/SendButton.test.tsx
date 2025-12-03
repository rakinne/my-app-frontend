import { render, screen, fireEvent, act } from '@testing-library/react';
import { SendButton } from '../SendButton';

describe('SendButton', () => {
  it('invokes onSend and triggers animation', async () => {
    vi.useFakeTimers();
    const onSend = vi.fn();
    render(<SendButton amount={50} onSend={onSend} disabled={false} />);

    const button = screen.getByRole('button', { name: /send 50 bites/i });
    await act(async () => {
      fireEvent.click(button);
    });

    expect(onSend).toHaveBeenCalledTimes(1);
    expect(button).toHaveClass('animate-pulse-glow');

    await act(async () => {
      vi.runAllTimers();
    });
  });

  it('remains disabled when flag is set', async () => {
    const onSend = vi.fn();
    render(<SendButton amount={10} onSend={onSend} disabled={true} />);
    const button = screen.getByRole('button', { name: /send 10 bites/i });
    await act(async () => {
      fireEvent.click(button);
    });
    expect(onSend).not.toHaveBeenCalled();
    expect(button).toBeDisabled();
  });
});

