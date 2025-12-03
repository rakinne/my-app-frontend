/**
 * Standalone hook for fetching live XRP exchange rates
 *
 * This hook does NOT depend on Descope SDK or authentication.
 * It fetches public exchange rate data from the backend.
 */

import { useState, useEffect, useCallback } from 'react';
import { API_URL, ENDPOINTS } from '@/lib/config';

interface ExchangeRate {
  xrp_per_usd: number;
  usd_per_xrp: number;
  is_live: boolean;
  timestamp: string;
}

interface UseXrpRateResult {
  /** USD per XRP (e.g., 2.23 means 1 XRP = $2.23) */
  usdPerXrp: number;
  /** Whether the rate is from live API (vs fallback) */
  isLive: boolean;
  /** Loading state */
  isLoading: boolean;
  /** Error message if fetch failed */
  error: string | null;
  /** Manually refresh the rate */
  refresh: () => void;
}

// Fallback rate if API is unavailable (1 XRP = $2.00)
const FALLBACK_USD_PER_XRP = 2.0;

// Refresh interval: 60 seconds
const REFRESH_INTERVAL_MS = 60 * 1000;

/**
 * Hook to fetch and cache live XRP exchange rates
 *
 * Features:
 * - Auto-refreshes every 60 seconds
 * - Falls back to default rate if API unavailable
 * - No authentication required (public endpoint)
 *
 * @example
 * ```tsx
 * function PriceDisplay() {
 *   const { usdPerXrp, isLive } = useXrpRate();
 *   return <div>1 XRP = ${usdPerXrp.toFixed(2)} {isLive ? '(live)' : ''}</div>;
 * }
 * ```
 */
export function useXrpRate(): UseXrpRateResult {
  const [usdPerXrp, setUsdPerXrp] = useState(FALLBACK_USD_PER_XRP);
  const [isLive, setIsLive] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRate = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}${ENDPOINTS.RATES}`);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data: ExchangeRate = await response.json();

      setUsdPerXrp(data.usd_per_xrp);
      setIsLive(data.is_live);
      setError(null);
    } catch (err) {
      console.warn('Failed to fetch XRP rate, using fallback:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch rate');
      // Keep existing rate or use fallback
      setIsLive(false);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initial fetch
  useEffect(() => {
    fetchRate();
  }, [fetchRate]);

  // Auto-refresh every 60 seconds
  useEffect(() => {
    const interval = setInterval(fetchRate, REFRESH_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [fetchRate]);

  return {
    usdPerXrp,
    isLive,
    isLoading,
    error,
    refresh: fetchRate,
  };
}

/**
 * Convert Bites to USD using live XRP rate
 *
 * Formula: Bites → USD
 * 1 Bite = 1¢ = $0.01
 * So: bites * 0.01 = USD
 *
 * Note: The XRP rate is used for display context, but Bites are always 1¢
 */
export function bitesToUsd(bites: number): number {
  return bites * 0.01;
}

/**
 * Convert Bites to XRP using live rate
 *
 * Formula: Bites → XRP
 * 1. Bites to USD: bites * 0.01
 * 2. USD to XRP: usd / usdPerXrp
 */
export function bitesToXrp(bites: number, usdPerXrp: number): number {
  const usd = bites * 0.01;
  return usdPerXrp > 0 ? usd / usdPerXrp : 0;
}
