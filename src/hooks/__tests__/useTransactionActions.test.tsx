import { renderHook, act } from '@testing-library/react';
import { useTransactionActions } from '../useTransactionActions';
import { toast } from 'sonner';
import type { Mock } from 'vitest';

const updateBalanceMock = vi.fn();
const addTransactionMock = vi.fn();
const navigateMock = vi.fn();

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({
    updateBalance: updateBalanceMock,
  }),
}));

vi.mock('@/contexts/TransactionsContext', () => ({
  useTransactions: () => ({
    addTransaction: addTransactionMock,
  }),
}));

vi.mock('react-router-dom', () => ({
  useNavigate: () => navigateMock,
}));

describe('useTransactionActions', () => {
  beforeEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
    updateBalanceMock.mockReset();
    addTransactionMock.mockReset();
    navigateMock.mockReset();
  });

  it('sends bites, updates balance, and logs transaction', () => {
    const { result } = renderHook(() => useTransactionActions());

    act(() => {
      result.current.sendBites(100, 'Alice');
    });

    expect(updateBalanceMock).toHaveBeenCalledWith(-100);
    expect(addTransactionMock).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'sent',
        bites: -100,
        xrp: -0.03,
        recipient: 'Alice',
      }),
    );
    expect(toast.success).toHaveBeenCalledWith(expect.stringContaining('100 Bites'), expect.any(Object));
    const [, toastOptions] = (toast.success as Mock).mock.calls[0];
    expect(toastOptions?.action?.label).toBe('View Activity');
    toastOptions?.action?.onClick();
    expect(navigateMock).toHaveBeenCalledWith('/transactions');
  });

  it('purchases bites asynchronously', async () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useTransactionActions());

    await act(async () => {
      const promise = result.current.purchaseBites(500);
      vi.runAllTimers();
      await promise;
    });

    expect(updateBalanceMock).toHaveBeenCalledWith(500);
    expect(addTransactionMock).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'received',
        bites: 500,
        xrp: 0.15,
      }),
    );
    expect(toast.success).toHaveBeenCalledWith(expect.stringContaining('500'), expect.any(Object));
  });
});

