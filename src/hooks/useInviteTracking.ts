import { useState, useEffect } from 'react';

interface InviteRecord {
  phoneNumber: string;
  invitedAt: string;
  contactName: string;
}

const STORAGE_KEY = 'lovebites_pending_invites';

export const useInviteTracking = () => {
  const [pendingInvites, setPendingInvites] = useState<InviteRecord[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      setPendingInvites(JSON.parse(stored));
    }
  }, []);

  const trackInvite = (phoneNumber: string, contactName: string) => {
    const newInvite: InviteRecord = {
      phoneNumber,
      contactName,
      invitedAt: new Date().toISOString(),
    };

    setPendingInvites(prev => {
      const updated = [...prev.filter(inv => inv.phoneNumber !== phoneNumber), newInvite];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  };

  const clearInvite = (phoneNumber: string) => {
    setPendingInvites(prev => {
      const updated = prev.filter(inv => inv.phoneNumber !== phoneNumber);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  };

  const isInvited = (phoneNumber: string): Date | null => {
    const invite = pendingInvites.find(inv => inv.phoneNumber === phoneNumber);
    return invite ? new Date(invite.invitedAt) : null;
  };

  return { trackInvite, clearInvite, isInvited, pendingInvites };
};
