import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ContactList } from '../ContactList';
import type { Contact } from '@/lib/types';
import { toast } from 'sonner';

const selectMock = vi.fn();
const sendInviteMock = vi.fn().mockResolvedValue(true);
const isInvitedMock = vi.fn().mockReturnValue(null);

vi.mock('@/hooks/useInviteTracking', () => ({
  useInviteTracking: () => ({
    isInvited: isInvitedMock,
  }),
}));

vi.mock('@/hooks/useInviteActions', () => ({
  useInviteActions: () => ({
    sendInvite: sendInviteMock,
    isInviting: false,
  }),
}));

const contacts: Contact[] = [
  {
    id: '1',
    name: 'Registered User',
    phoneNumber: '+15551234567',
    isRegistered: true,
  },
  {
    id: '2',
    name: 'New Friend',
    phoneNumber: '+15558765432',
    isRegistered: false,
  },
];

describe('ContactList', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (toast.error as vi.Mock)?.mockClear?.();
  });

  it('selects a registered contact', async () => {
    render(<ContactList contacts={contacts} onSelect={selectMock} selectedPhone="" />);
    await userEvent.click(screen.getByText('Registered User'));
    expect(selectMock).toHaveBeenCalledWith(expect.objectContaining({ phoneNumber: '+15551234567' }));
  });

  it('blocks unregistered contact selection and shows toast', async () => {
    render(<ContactList contacts={contacts} onSelect={selectMock} selectedPhone="" />);
    await userEvent.click(screen.getByText('New Friend'));
    expect(selectMock).not.toHaveBeenCalled();
    expect(toast.error).toHaveBeenCalled();
  });

  it('invites unregistered contact via button', async () => {
    render(<ContactList contacts={contacts} onSelect={selectMock} selectedPhone="" />);
    const inviteButton = screen.getByRole('button', { name: /invite/i });
    await userEvent.click(inviteButton);
    expect(sendInviteMock).toHaveBeenCalledWith({
      phoneNumber: '+15558765432',
      contactName: 'New Friend',
    });
  });
});

