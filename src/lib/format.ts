import { BITES_PER_DOLLAR } from './constants';

/**
 * Format a date to a human-readable string
 */
export const formatDate = (date: Date = new Date()): string => {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
};

/**
 * Convert bites to dollars
 */
export const bitesToDollars = (bites: number): string => {
  return (bites / BITES_PER_DOLLAR).toFixed(2);
};

/**
 * Calculate XRP from bites
 *
 * NOTE: This uses a static fallback rate. For accurate XRP values,
 * use the backend API's balance_xrp or the /api/rates endpoint.
 *
 * @deprecated Use backend-provided XRP values instead
 */
export const bitesToXRP = (bites: number): number => {
  // Static fallback - real rate comes from backend
  return bites * 0.01; // Default rate from config/base.yaml
};

/**
 * Format bites as a display string
 */
export const formatBites = (bites: number): string => {
  return `${bites.toLocaleString()} Bites`;
};

/**
 * Normalize phone number to E.164 format
 *
 * Converts various phone formats to +1XXXXXXXXXX format:
 * - "555-123-4567" -> "+15551234567"
 * - "(555) 123-4567" -> "+15551234567"
 * - "5551234567" -> "+15551234567"
 * - "+1 555 123 4567" -> "+15551234567"
 * - "+15551234567" -> "+15551234567" (already valid)
 *
 * @param phone - Phone number in any common format
 * @returns Phone number in E.164 format
 */
export const normalizePhoneToE164 = (phone: string): string => {
  // Remove all non-digit characters except leading +
  const hasPlus = phone.startsWith('+');
  const digits = phone.replace(/\D/g, '');

  // If already has country code (11 digits starting with 1 for US)
  if (digits.length === 11 && digits.startsWith('1')) {
    return `+${digits}`;
  }

  // If 10 digits (US number without country code), add +1
  if (digits.length === 10) {
    return `+1${digits}`;
  }

  // If has plus and valid length, return as-is with plus
  if (hasPlus && digits.length >= 10 && digits.length <= 15) {
    return `+${digits}`;
  }

  // Return with plus prefix for other international numbers
  if (digits.length >= 10 && digits.length <= 15) {
    return `+${digits}`;
  }

  // Return original if can't normalize (will fail backend validation)
  return phone;
};
