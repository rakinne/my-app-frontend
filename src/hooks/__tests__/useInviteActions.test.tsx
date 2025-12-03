import { renderHook, act, waitFor } from '@testing-library/react';
import { useInviteActions } from '../useInviteActions';
import { toast } from 'sonner';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import React from 'react';

// Mock data
const mockSessionToken = 'mock-session-token';
const mockInviteResponse = {
  invite_id: 'inv_123',
  phone_number: '+1234567890',
  contact_name: 'Alice',
  invited_at: new Date().toISOString(),
  sms_sent: true,
  sms_message: 'Join LoveBites!',
};

// Mock useInviteTracking
const trackInviteMock = vi.fn();
vi.mock('../useInviteTracking', () => ({
  useInviteTracking: () => ({
    trackInvite: trackInviteMock,
  }),
}));

// Mock useContacts for contactsKeys
vi.mock('../useContacts', () => ({
  contactsKeys: {
    all: ['contacts'],
  },
}));

// Mock Descope session
vi.mock('@descope/react-sdk', () => ({
  useSession: () => ({
    sessionToken: mockSessionToken,
  }),
}));

// Mock apiFetch
const mockApiFetch = vi.fn();
vi.mock('@/lib/api', () => ({
  apiFetch: (...args: unknown[]) => mockApiFetch(...args),
}));

// Create wrapper with QueryClient
const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

describe('useInviteActions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    trackInviteMock.mockReset();
    mockApiFetch.mockReset();
    mockApiFetch.mockResolvedValue(mockInviteResponse);
  });

  it('sends invite, tracks contact, and shows success toast', async () => {
    const { result } = renderHook(() => useInviteActions(), {
      wrapper: createWrapper(),
    });

    let success: boolean | undefined;
    await act(async () => {
      success = await result.current.sendInvite({
        phoneNumber: '+1234567890',
        contactName: 'Alice',
      });
    });

    expect(success).toBe(true);
    expect(mockApiFetch).toHaveBeenCalledWith(
      '/api/contacts/invites',
      expect.objectContaining({
        token: mockSessionToken,
        method: 'POST',
        body: {
          phone_number: '+1234567890',
          contact_name: 'Alice',
        },
      })
    );
    expect(trackInviteMock).toHaveBeenCalledWith('+1234567890', 'Alice');
    expect(toast.success).toHaveBeenCalledWith('Invitation sent!', expect.any(Object));
  });

  it('prevents concurrent invites', async () => {
    // Make the API call slow
    mockApiFetch.mockImplementation(
      () => new Promise((resolve) => setTimeout(() => resolve(mockInviteResponse), 100))
    );

    const { result } = renderHook(() => useInviteActions(), {
      wrapper: createWrapper(),
    });

    // Start first invite (don't await)
    let firstPromise: Promise<boolean>;
    act(() => {
      firstPromise = result.current.sendInvite({
        phoneNumber: '+123',
        contactName: 'Alice',
      });
    });

    // Try second invite immediately (should be blocked)
    let secondAttempt: boolean | undefined;
    await act(async () => {
      secondAttempt = await result.current.sendInvite({
        phoneNumber: '+456',
        contactName: 'Bob',
      });
    });

    expect(secondAttempt).toBe(false);
    expect(toast.error).toHaveBeenCalledWith('Please wait', expect.any(Object));

    // Wait for first to complete
    await act(async () => {
      await firstPromise!;
    });
  });

  it('resends invite with dedicated toast copy', async () => {
    const { result } = renderHook(() => useInviteActions(), {
      wrapper: createWrapper(),
    });

    await act(async () => {
      await result.current.resendInvite({
        phoneNumber: '+1234567890',
        contactName: 'Alice',
      });
    });

    expect(trackInviteMock).toHaveBeenCalledWith('+1234567890', 'Alice');
    expect(toast.success).toHaveBeenCalledWith('Invitation resent!', expect.any(Object));
  });

  it('shows error toast when API fails', async () => {
    mockApiFetch.mockRejectedValue(new Error('Network error'));

    const { result } = renderHook(() => useInviteActions(), {
      wrapper: createWrapper(),
    });

    let success: boolean | undefined;
    await act(async () => {
      success = await result.current.sendInvite({
        phoneNumber: '+1234567890',
        contactName: 'Alice',
      });
    });

    expect(success).toBe(false);
    expect(toast.error).toHaveBeenCalled();
  });

  it('shows auth error when no session token', async () => {
    // Override mock to return no token
    vi.mocked(await import('@descope/react-sdk')).useSession = vi.fn(() => ({
      sessionToken: undefined,
    })) as any;

    const { result } = renderHook(() => useInviteActions(), {
      wrapper: createWrapper(),
    });

    let success: boolean | undefined;
    await act(async () => {
      success = await result.current.sendInvite({
        phoneNumber: '+1234567890',
        contactName: 'Alice',
      });
    });

    expect(success).toBe(false);
    expect(toast.error).toHaveBeenCalledWith('Authentication error', expect.any(Object));
  });
});
