/**
 * React Query hooks for balance operations
 *
 * Provides hooks for fetching current balance and balance history from the API.
 */

import { useQuery, UseQueryResult } from '@tanstack/react-query';
import { useSession, useUser } from '@descope/react-sdk';
import { apiFetch } from '@/lib/api';
import { Balance, BalanceHistory, Timeframe } from '@/lib/api-types';
import { ENDPOINTS } from '@/lib/config';

/**
 * Query keys for balance-related queries
 */
export const balanceKeys = {
  all: ['balance'] as const,
  current: (userId: string) => [...balanceKeys.all, 'current', userId] as const,
  history: (userId: string, timeframe: Timeframe) =>
    [...balanceKeys.all, 'history', userId, timeframe] as const,
};

/**
 * Hook to fetch current user balance
 *
 * Features:
 * - Auto-refetches every 30 seconds
 * - Invalidates on window focus
 * - Caches for 60 seconds
 * - Requires authentication
 *
 * @returns Query result with balance data
 *
 * @example
 * ```tsx
 * function BalanceDisplay() {
 *   const { data: balance, isLoading, error } = useBalance();
 *
 *   if (isLoading) return <div>Loading...</div>;
 *   if (error) return <div>Error loading balance</div>;
 *
 *   return <div>{balance.balance_bites}¢</div>;
 * }
 * ```
 */
export function useBalance(): UseQueryResult<Balance, Error> {
  const { sessionToken } = useSession();
  const { user } = useUser();
  const userId = user?.userId || '';

  return useQuery({
    queryKey: balanceKeys.current(userId),
    queryFn: async () => {
      if (!sessionToken) {
        throw new Error('No authentication token available');
      }

      return apiFetch<Balance>(ENDPOINTS.BALANCE, {
        token: sessionToken,
      });
    },
    enabled: !!sessionToken && !!userId, // Only run when authenticated
    staleTime: 60 * 1000, // Consider data fresh for 60 seconds
    refetchInterval: 30 * 1000, // Auto-refetch every 30 seconds
    refetchOnWindowFocus: true, // Refetch when user returns to tab
    retry: 3, // Retry failed requests up to 3 times
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000), // Exponential backoff
  });
}

/**
 * Hook to fetch balance history for a specific timeframe
 *
 * Features:
 * - Caches per timeframe
 * - Auto-refetches every 60 seconds
 * - Invalidates on window focus
 * - Requires authentication
 *
 * @param timeframe - Timeframe for balance history (24H, 1W, 1M, 6M, 1Y, ALL)
 * @returns Query result with balance history data
 *
 * @example
 * ```tsx
 * function BalanceChart() {
 *   const [timeframe, setTimeframe] = useState<Timeframe>('1W');
 *   const { data: history, isLoading } = useBalanceHistory(timeframe);
 *
 *   if (isLoading) return <div>Loading chart...</div>;
 *
 *   return (
 *     <LineChart data={history.data_points}>
 *       // Chart implementation
 *     </LineChart>
 *   );
 * }
 * ```
 */
export function useBalanceHistory(
  timeframe: Timeframe = '1W'
): UseQueryResult<BalanceHistory, Error> {
  const { sessionToken } = useSession();
  const { user } = useUser();
  const userId = user?.userId || '';

  return useQuery({
    queryKey: balanceKeys.history(userId, timeframe),
    queryFn: async () => {
      if (!sessionToken) {
        throw new Error('No authentication token available');
      }

      return apiFetch<BalanceHistory>(
        `${ENDPOINTS.BALANCE}/history?timeframe=${timeframe}`,
        {
          token: sessionToken,
        }
      );
    },
    enabled: !!sessionToken && !!userId, // Only run when authenticated
    staleTime: 60 * 1000, // Consider data fresh for 60 seconds
    refetchInterval: 60 * 1000, // Auto-refetch every 60 seconds
    refetchOnWindowFocus: true,
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
}

/**
 * Helper hook to get balance in different formats
 *
 * @returns Balance values and loading state
 *
 * @example
 * ```tsx
 * function Balance() {
 *   const { bites, usd, xrp, isLoading } = useBalanceFormatted();
 *
 *   if (isLoading) return <Skeleton />;
 *
 *   return (
 *     <div>
 *       <div>{bites}¢</div>
 *       <div>${usd}</div>
 *       <div>{xrp} XRP</div>
 *     </div>
 *   );
 * }
 * ```
 */
export function useBalanceFormatted() {
  const { data: balance, isLoading, error } = useBalance();

  return {
    bites: balance?.balance_bites ?? 0,
    usd: balance?.balance_usd ?? 0,
    xrp: balance?.balance_xrp ?? 0,
    lastUpdated: balance?.last_updated,
    isLoading,
    error,
  };
}
