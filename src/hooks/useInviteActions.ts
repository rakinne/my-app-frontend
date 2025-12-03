/**
 * React hooks for invite actions
 *
 * Provides hooks for sending and resending invites to unregistered users.
 * Uses the backend API to send SMS invitations via Descope.
 */

import { useRef, useState } from 'react';
import { useSession } from '@descope/react-sdk';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';
import { Invite, CreateInviteRequest } from '@/lib/api-types';
import { ENDPOINTS } from '@/lib/config';
import { normalizePhoneToE164 } from '@/lib/format';
import { useInviteTracking } from './useInviteTracking';
import { contactsKeys } from './useContacts';

interface InviteRequest {
  phoneNumber: string;
  contactName: string;
}

export const useInviteActions = () => {
  const [isInviting, setIsInviting] = useState(false);
  const invitingRef = useRef(false);
  const { sessionToken } = useSession();
  const queryClient = useQueryClient();
  const { trackInvite } = useInviteTracking();

  /**
   * Send an invite using the backend API
   *
   * Backend endpoint:
   * - POST /api/contacts/invites
   * - Sends SMS invitation via configured SMS provider
   * - Creates contact record in database
   *
   * @param request - Phone number and contact name
   * @returns true if invite sent successfully, false otherwise
   */
  const sendInvite = async (request: InviteRequest): Promise<boolean> => {
    if (invitingRef.current) {
      toast.error('Please wait', {
        description: 'An invite is already being sent',
      });
      return false;
    }

    if (!sessionToken) {
      toast.error('Authentication error', {
        description: 'Please log in again',
        duration: 4000,
      });
      return false;
    }

    invitingRef.current = true;
    setIsInviting(true);

    try {
      // Normalize phone number to E.164 format
      const normalizedPhone = normalizePhoneToE164(request.phoneNumber);

      // Build API request
      const apiRequest: CreateInviteRequest = {
        phone_number: normalizedPhone,
        contact_name: request.contactName,
      };

      // Call backend API
      const response = await apiFetch<Invite>(ENDPOINTS.INVITES, {
        token: sessionToken,
        method: 'POST',
        body: apiRequest,
      });

      // Track the invite locally for UI state
      trackInvite(normalizedPhone, request.contactName);

      // Invalidate contacts cache to refresh the list
      queryClient.invalidateQueries({ queryKey: contactsKeys.all });

      // Show success toast
      toast.success('Invitation sent!', {
        description: response.invite_sent
          ? `${request.contactName} will receive an SMS to join LoveBites`
          : `Invite created for ${request.contactName}`,
        duration: 3000,
      });

      return true;

    } catch (error) {
      console.error('Failed to send invite:', error);

      // Handle specific error types
      if (error instanceof Error) {
        if (error.message.includes('network') || error.message.includes('Network')) {
          toast.error('Network error', {
            description: 'Please check your connection and try again',
            duration: 4000,
          });
        } else if (error.message.includes('401') || error.message.includes('unauthorized')) {
          toast.error('Authentication error', {
            description: 'Please log in again',
            duration: 4000,
          });
        } else if (error.message.includes('429') || error.message.includes('rate limit')) {
          toast.error('Too many invites', {
            description: 'Please wait a few minutes before sending more invites',
            duration: 4000,
          });
        } else if (error.message.includes('already registered') || error.message.includes('CONTACT_ALREADY_REGISTERED')) {
          toast.error('Already registered', {
            description: 'This person already has a LoveBites account',
            duration: 4000,
          });
        } else {
          toast.error('Failed to send invite', {
            description: error.message || 'Please try again later',
            duration: 4000,
          });
        }
      } else {
        toast.error('Failed to send invite', {
          description: 'An unexpected error occurred',
          duration: 4000,
        });
      }

      return false;

    } finally {
      invitingRef.current = false;
      setIsInviting(false);
    }
  };

  /**
   * Resend an invite to a previously invited contact
   *
   * Uses the same API endpoint - backend handles idempotency
   *
   * @param request - Phone number and contact name
   * @returns true if invite resent successfully, false otherwise
   */
  const resendInvite = async (request: InviteRequest): Promise<boolean> => {
    if (invitingRef.current) {
      toast.error('Please wait', {
        description: 'An invite is already being sent',
      });
      return false;
    }

    if (!sessionToken) {
      toast.error('Authentication error', {
        description: 'Please log in again',
        duration: 4000,
      });
      return false;
    }

    invitingRef.current = true;
    setIsInviting(true);

    try {
      // Normalize phone number to E.164 format
      const normalizedPhone = normalizePhoneToE164(request.phoneNumber);

      // Build API request (same as sendInvite)
      const apiRequest: CreateInviteRequest = {
        phone_number: normalizedPhone,
        contact_name: request.contactName,
      };

      // Call backend API
      const response = await apiFetch<Invite>(ENDPOINTS.INVITES, {
        token: sessionToken,
        method: 'POST',
        body: apiRequest,
      });

      // Update local tracking
      trackInvite(normalizedPhone, request.contactName);

      // Invalidate contacts cache
      queryClient.invalidateQueries({ queryKey: contactsKeys.all });

      // Show success toast
      toast.success('Invitation resent!', {
        description: response.invite_sent
          ? `${request.contactName} will receive another SMS invitation`
          : `Invite updated for ${request.contactName}`,
        duration: 3000,
      });

      return true;

    } catch (error) {
      console.error('Failed to resend invite:', error);

      if (error instanceof Error) {
        toast.error('Failed to resend invite', {
          description: error.message || 'Please try again later',
          duration: 4000,
        });
      } else {
        toast.error('Failed to resend invite', {
          description: 'An unexpected error occurred',
          duration: 4000,
        });
      }

      return false;

    } finally {
      invitingRef.current = false;
      setIsInviting(false);
    }
  };

  return {
    sendInvite,
    resendInvite,
    isInviting,
  };
};
