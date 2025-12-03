import { renderHook, act } from '@testing-library/react';
import { useInviteTracking } from '../useInviteTracking';

const STORAGE_KEY = 'lovebites_pending_invites';

describe('useInviteTracking', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('loads stored invites on mount', () => {
    const stored = [
      { phoneNumber: '+123', contactName: 'Alice', invitedAt: '2025-11-21T00:00:00.000Z' },
    ];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));

    const { result } = renderHook(() => useInviteTracking());

    expect(result.current.pendingInvites).toHaveLength(1);
    expect(result.current.isInvited('+123')).toBeInstanceOf(Date);
  });

  it('tracks invites, dedupes, and persists to storage', () => {
    const { result } = renderHook(() => useInviteTracking());

    act(() => {
      result.current.trackInvite('+123', 'Alice');
      result.current.trackInvite('+123', 'Alice Again');
      result.current.trackInvite('+456', 'Bob');
    });

    expect(result.current.pendingInvites).toHaveLength(2);
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    expect(stored).toHaveLength(2);
  });

  it('clears invites', () => {
    const { result } = renderHook(() => useInviteTracking());

    act(() => {
      result.current.trackInvite('+123', 'Alice');
      result.current.clearInvite('+123');
    });

    expect(result.current.pendingInvites).toHaveLength(0);
    expect(localStorage.getItem(STORAGE_KEY)).toBe('[]');
  });
});

