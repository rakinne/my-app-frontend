/**
 * React Query hooks for transfer operations
 *
 * Provides hooks for sending Bites and fetching transaction history.
 */

import { useMutation, useQuery, useQueryClient, UseQueryResult } from '@tanstack/react-query';
import { useSession, useUser } from '@descope/react-sdk';
import { apiFetch } from '@/lib/api';
import {
  CreateTransferRequest,
  Transfer,
  TransactionHistory,
  PaginationParams,
} from '@/lib/api-types';
import { ENDPOINTS } from '@/lib/config';
import { balanceKeys } from './useBalance';
import { getErrorMessage, shouldLogout, logError } from '@/lib/errors';
import { toast } from 'sonner';

/**
 * Query keys for transfer-related queries
 */
export const transferKeys = {
  all: ['transfers'] as const,
  detail: (id: string) => [...transferKeys.all, 'detail', id] as const,
};

/**
 * Query keys for transaction history
 */
export const historyKeys = {
  all: ['history'] as const,
  list: (userId: string, params?: PaginationParams) =>
    [...historyKeys.all, 'list', userId, params] as const,
};

/**
 * Hook to send Bites to another user
 *
 * Features:
 * - Automatic idempotency key generation
 * - Optimistic UI updates
 * - Invalidates balance and history caches on success
 * - Error handling with toast notifications
 * - Automatic logout on auth failures
 *
 * @returns Mutation object for sending transfers
 *
 * @example
 * ```tsx
 * function SendMoney() {
 *   const sendBites = useSendBites();
 *
 *   const handleSend = async () => {
 *     try {
 *       const result = await sendBites.mutateAsync({
 *         to_phone_number: '+12025551234',
 *         amount_bites: 100,
 *         note: 'Thanks!',
 *       });
 *       toast.success(`Sent ${result.amount_bites}¢ successfully!`);
 *     } catch (error) {
 *       // Error is already handled by mutation
 *     }
 *   };
 *
 *   return (
 *     <button onClick={handleSend} disabled={sendBites.isPending}>
 *       Send Bites
 *     </button>
 *   );
 * }
 * ```
 */
export function useSendBites() {
  const { sessionToken } = useSession();
  const { user } = useUser();
  const queryClient = useQueryClient();
  const userId = user?.userId || '';

  return useMutation({
    mutationFn: async (request: CreateTransferRequest): Promise<Transfer> => {
      if (!sessionToken) {
        throw new Error('No authentication token available');
      }

      // Generate idempotency key
      const idempotencyKey = crypto.randomUUID();

      return apiFetch<Transfer>(ENDPOINTS.TRANSFERS, {
        method: 'POST',
        token: sessionToken,
        body: request,
        idempotencyKey,
      });
    },

    onMutate: async (request) => {
      // Cancel outgoing refetches (so they don't overwrite our optimistic update)
      await queryClient.cancelQueries({ queryKey: balanceKeys.current(userId) });

      // Snapshot the previous balance
      const previousBalance = queryClient.getQueryData(balanceKeys.current(userId));

      // Optimistically update balance (subtract the sent amount)
      queryClient.setQueryData(balanceKeys.current(userId), (old: any) => {
        if (!old) return old;
        return {
          ...old,
          balance_bites: old.balance_bites - request.amount_bites,
          balance_usd: (old.balance_bites - request.amount_bites) / 100,
        };
      });

      return { previousBalance };
    },

    onSuccess: (transfer) => {
      // Invalidate and refetch balance
      queryClient.invalidateQueries({ queryKey: balanceKeys.current(userId) });

      // Invalidate and refetch transaction history
      queryClient.invalidateQueries({ queryKey: historyKeys.all });

      // Show success toast
      toast.success(
        `Sent ${transfer.amount_bites}¢ to ${transfer.to_phone_number}`,
        {
          description: transfer.status === 'PENDING'
            ? 'Transaction is being processed...'
            : 'Transaction completed successfully!',
        }
      );
    },

    onError: (error, variables, context) => {
      // Rollback optimistic update
      if (context?.previousBalance) {
        queryClient.setQueryData(balanceKeys.current(userId), context.previousBalance);
      }

      // Log error
      logError(error, 'Send Bites');

      // Show error toast
      const errorMessage = getErrorMessage(error);
      toast.error('Failed to send Bites', {
        description: errorMessage,
      });

      // Handle auth errors
      if (shouldLogout(error)) {
        // Logout will be handled by error boundary or auth context
        console.error('Authentication failed, please log in again');
      }
    },
  });
}

/**
 * Hook to fetch transaction history with pagination
 *
 * Features:
 * - Pagination support
 * - Auto-refetch on window focus
 * - Caches per user and pagination params
 *
 * @param params - Pagination parameters (limit, offset)
 * @returns Query result with transaction history
 *
 * @example
 * ```tsx
 * function TransactionHistory() {
 *   const [offset, setOffset] = useState(0);
 *   const { data: history, isLoading } = useTransactionHistory({ limit: 20, offset });
 *
 *   if (isLoading) return <div>Loading...</div>;
 *
 *   return (
 *     <div>
 *       {history.transactions.map(tx => (
 *         <TransactionItem key={tx.transaction_id} transaction={tx} />
 *       ))}
 *       {history.has_more && (
 *         <button onClick={() => setOffset(offset + 20)}>Load More</button>
 *       )}
 *     </div>
 *   );
 * }
 * ```
 */
export function useTransactionHistory(
  params: PaginationParams = { limit: 50, offset: 0 }
): UseQueryResult<TransactionHistory, Error> {
  const { sessionToken } = useSession();
  const { user } = useUser();
  const userId = user?.userId || '';

  const { limit = 50, offset = 0 } = params;

  return useQuery({
    queryKey: historyKeys.list(userId, params),
    queryFn: async () => {
      if (!sessionToken) {
        throw new Error('No authentication token available');
      }

      const queryParams = new URLSearchParams({
        limit: String(limit),
        offset: String(offset),
      });

      return apiFetch<TransactionHistory>(
        `${ENDPOINTS.HISTORY}?${queryParams}`,
        {
          token: sessionToken,
        }
      );
    },
    enabled: !!sessionToken && !!userId,
    staleTime: 30 * 1000, // Consider data fresh for 30 seconds
    refetchOnWindowFocus: true,
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
}

/**
 * Hook to fetch a specific transfer by ID
 *
 * @param transactionId - Transaction UUID
 * @returns Query result with transfer details
 *
 * @example
 * ```tsx
 * function TransactionDetails({ id }: { id: string }) {
 *   const { data: transfer, isLoading } = useTransfer(id);
 *
 *   if (isLoading) return <div>Loading...</div>;
 *   if (!transfer) return <div>Transaction not found</div>;
 *
 *   return (
 *     <div>
 *       <div>Amount: {transfer.amount_bites}¢</div>
 *       <div>Status: {transfer.status}</div>
 *     </div>
 *   );
 * }
 * ```
 */
export function useTransfer(transactionId: string): UseQueryResult<Transfer, Error> {
  const { sessionToken } = useSession();

  return useQuery({
    queryKey: transferKeys.detail(transactionId),
    queryFn: async () => {
      if (!sessionToken) {
        throw new Error('No authentication token available');
      }

      return apiFetch<Transfer>(`${ENDPOINTS.TRANSFERS}/${transactionId}`, {
        token: sessionToken,
      });
    },
    enabled: !!sessionToken && !!transactionId,
    staleTime: 60 * 1000,
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
}

/**
 * Helper hook to invalidate all transfer-related caches
 *
 * Useful after operations that affect multiple queries
 *
 * @returns Function to invalidate caches
 *
 * @example
 * ```tsx
 * function AdminPanel() {
 *   const invalidateTransfers = useInvalidateTransfers();
 *
 *   const handleRefresh = async () => {
 *     await invalidateTransfers();
 *     toast.success('Refreshed all data');
 *   };
 *
 *   return <button onClick={handleRefresh}>Refresh</button>;
 * }
 * ```
 */
export function useInvalidateTransfers() {
  const queryClient = useQueryClient();
  const { user } = useUser();
  const userId = user?.userId || '';

  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: transferKeys.all }),
      queryClient.invalidateQueries({ queryKey: historyKeys.all }),
      queryClient.invalidateQueries({ queryKey: balanceKeys.current(userId) }),
    ]);
  };
}
