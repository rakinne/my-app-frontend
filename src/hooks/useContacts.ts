/**
 * React Query hooks for contacts operations
 *
 * Provides hooks for fetching contacts and creating invites from the API.
 */

import { useQuery, useMutation, useQueryClient, UseQueryResult, UseMutationResult } from '@tanstack/react-query';
import { useSession, useUser } from '@descope/react-sdk';
import { apiFetch } from '@/lib/api';
import { ContactList, Contact, CreateInviteRequest, Invite } from '@/lib/api-types';
import { ENDPOINTS } from '@/lib/config';

/**
 * Query keys for contacts-related queries
 */
export const contactsKeys = {
  all: ['contacts'] as const,
  list: (userId: string) => [...contactsKeys.all, 'list', userId] as const,
};

/**
 * Hook to fetch user's contact list
 *
 * Features:
 * - Sorted by recent transactions
 * - Includes registered status
 * - Auto-refetches on window focus
 * - Requires authentication
 *
 * @returns Query result with contacts data
 *
 * @example
 * ```tsx
 * function ContactsList() {
 *   const { data, isLoading, error } = useContacts();
 *
 *   if (isLoading) return <div>Loading...</div>;
 *   if (error) return <div>Error loading contacts</div>;
 *
 *   return (
 *     <ul>
 *       {data.contacts.map(contact => (
 *         <li key={contact.contact_id}>{contact.display_name}</li>
 *       ))}
 *     </ul>
 *   );
 * }
 * ```
 */
export function useContacts(): UseQueryResult<ContactList, Error> {
  const { sessionToken } = useSession();
  const { user } = useUser();
  const userId = user?.userId || '';

  return useQuery({
    queryKey: contactsKeys.list(userId),
    queryFn: async () => {
      if (!sessionToken) {
        throw new Error('No authentication token available');
      }

      return apiFetch<ContactList>(ENDPOINTS.CONTACTS, {
        token: sessionToken,
      });
    },
    enabled: !!sessionToken && !!userId, // Only run when authenticated
    staleTime: 60 * 1000, // Consider data fresh for 60 seconds
    refetchOnWindowFocus: true, // Refetch when user returns to tab
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
}

/**
 * Hook to send an invite to an unregistered user
 *
 * Features:
 * - Calls backend SMS service
 * - Invalidates contacts cache on success
 * - Returns invite details
 *
 * @returns Mutation result for sending invites
 *
 * @example
 * ```tsx
 * function InviteButton({ phoneNumber, name }) {
 *   const { mutate: sendInvite, isPending } = useSendInvite();
 *
 *   const handleInvite = () => {
 *     sendInvite(
 *       { phone_number: phoneNumber, contact_name: name },
 *       { onSuccess: () => toast.success('Invite sent!') }
 *     );
 *   };
 *
 *   return (
 *     <button onClick={handleInvite} disabled={isPending}>
 *       {isPending ? 'Sending...' : 'Invite'}
 *     </button>
 *   );
 * }
 * ```
 */
export function useSendInvite(): UseMutationResult<Invite, Error, CreateInviteRequest> {
  const { sessionToken } = useSession();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (request: CreateInviteRequest) => {
      if (!sessionToken) {
        throw new Error('No authentication token available');
      }

      return apiFetch<Invite>(`${ENDPOINTS.CONTACTS}/invites`, {
        token: sessionToken,
        method: 'POST',
        body: request,
      });
    },
    onSuccess: () => {
      // Invalidate contacts cache to refresh the list
      queryClient.invalidateQueries({ queryKey: contactsKeys.all });
    },
  });
}

/**
 * Helper to transform API contact to frontend Contact type
 *
 * @param apiContact - Contact from API response
 * @returns Contact in frontend format
 */
export function transformContact(apiContact: Contact): {
  id: string;
  name: string;
  phoneNumber: string;
  isRegistered: boolean;
  lastTransaction?: Date;
  invitedAt?: Date;
} {
  return {
    id: apiContact.contact_id,
    name: apiContact.display_name,
    phoneNumber: apiContact.phone_number,
    isRegistered: apiContact.is_registered,
    lastTransaction: apiContact.last_transaction_at
      ? new Date(apiContact.last_transaction_at)
      : undefined,
    invitedAt: apiContact.invited_at
      ? new Date(apiContact.invited_at)
      : undefined,
  };
}

/**
 * Hook to get contacts in frontend format
 *
 * @returns Contacts transformed to frontend format with loading state
 */
export function useContactsFormatted() {
  const { data, isLoading, error, refetch } = useContacts();

  const contacts = data?.contacts.map(transformContact) || [];

  return {
    contacts,
    isLoading,
    error,
    refetch,
  };
}
