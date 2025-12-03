/**
 * Frontend Error Handling
 *
 * Standardized error handling for API responses and user-friendly error messages.
 */

import { APIError, ErrorCode, isAPIError } from './api-types';

/**
 * User-friendly error messages mapped from error codes
 */
export const ERROR_MESSAGES: Record<string, string> = {
  // Authentication errors
  [ErrorCode.INVALID_TOKEN]: 'Your session has expired. Please log in again.',
  [ErrorCode.MISSING_TOKEN]: 'Authentication required. Please log in.',

  // Authorization errors
  [ErrorCode.FORBIDDEN]: 'You do not have permission to perform this action.',

  // Resource errors
  [ErrorCode.NOT_FOUND]: 'The requested resource was not found.',

  // Validation errors
  [ErrorCode.INVALID_PHONE_NUMBER]: 'Please enter a valid phone number.',
  [ErrorCode.INVALID_AMOUNT]: 'Please enter a valid amount between 1¢ and $100.',
  [ErrorCode.INSUFFICIENT_BALANCE]: 'Insufficient balance to complete this transfer.',

  // Conflict errors
  [ErrorCode.DUPLICATE_IDEMPOTENCY_KEY]: 'This transaction has already been processed.',
  [ErrorCode.USER_ALREADY_EXISTS]: 'An account with this phone number already exists.',
  [ErrorCode.CONTACT_ALREADY_REGISTERED]: 'This contact already has a LoveBites account.',

  // Rate limiting
  [ErrorCode.RATE_LIMIT_EXCEEDED]: 'Too many requests. Please try again in a few minutes.',

  // Server errors
  [ErrorCode.XRPL_ERROR]: 'Blockchain network error. Please try again.',
  [ErrorCode.DATABASE_ERROR]: 'Database error. Please try again.',
  [ErrorCode.SMS_SERVICE_ERROR]: 'Failed to send SMS. Please try again.',
  [ErrorCode.INTERNAL_ERROR]: 'An unexpected error occurred. Please try again.',

  // Default fallback
  DEFAULT: 'Something went wrong. Please try again.',
};

/**
 * Get user-friendly error message from API error
 */
export function getErrorMessage(error: APIError | Error | unknown): string {
  // Handle API errors
  if (isAPIError(error)) {
    const code = error.error.code;
    return ERROR_MESSAGES[code] || ERROR_MESSAGES.DEFAULT;
  }

  // Handle Error objects
  if (error instanceof Error) {
    return error.message || ERROR_MESSAGES.DEFAULT;
  }

  // Handle network errors
  if (typeof error === 'object' && error !== null && 'message' in error) {
    return String(error.message);
  }

  // Fallback
  return ERROR_MESSAGES.DEFAULT;
}

/**
 * Get detailed error message with context (for logging/debugging)
 */
export function getDetailedErrorMessage(error: APIError | Error | unknown): string {
  if (isAPIError(error)) {
    const { code, message, details } = error.error;
    const detailsStr = details ? `\nDetails: ${JSON.stringify(details, null, 2)}` : '';
    return `[${code}] ${message}${detailsStr}`;
  }

  if (error instanceof Error) {
    return `${error.name}: ${error.message}\n${error.stack || ''}`;
  }

  return String(error);
}

/**
 * Check if error should trigger logout (authentication failures)
 */
export function shouldLogout(error: APIError | Error | unknown): boolean {
  if (!isAPIError(error)) {
    return false;
  }

  const authErrors = [
    ErrorCode.INVALID_TOKEN,
    ErrorCode.MISSING_TOKEN,
  ];

  return authErrors.includes(error.error.code as ErrorCode);
}

/**
 * Check if error should be retried (transient errors)
 */
export function shouldRetry(error: APIError | Error | unknown): boolean {
  if (!isAPIError(error)) {
    // Retry network errors
    if (error instanceof TypeError && error.message.includes('fetch')) {
      return true;
    }
    return false;
  }

  const retryableErrors = [
    ErrorCode.XRPL_ERROR,
    ErrorCode.DATABASE_ERROR,
    ErrorCode.INTERNAL_ERROR,
  ];

  return retryableErrors.includes(error.error.code as ErrorCode);
}

/**
 * Format insufficient balance error with specific amounts
 */
export function formatInsufficientBalanceError(
  required: number,
  available: number
): string {
  return `Insufficient balance. You need ${required}¢ but only have ${available}¢.`;
}

/**
 * Format rate limit error with reset time
 */
export function formatRateLimitError(resetAt?: string): string {
  if (!resetAt) {
    return ERROR_MESSAGES[ErrorCode.RATE_LIMIT_EXCEEDED];
  }

  const resetTime = new Date(resetAt);
  const now = new Date();
  const minutes = Math.ceil((resetTime.getTime() - now.getTime()) / 60000);

  if (minutes <= 0) {
    return 'Rate limit exceeded. Please try again now.';
  }

  return `Too many requests. Please try again in ${minutes} minute${minutes > 1 ? 's' : ''}.`;
}

/**
 * Log error to console in development
 */
export function logError(error: APIError | Error | unknown, context?: string): void {
  if (import.meta.env.DEV) {
    const contextStr = context ? `[${context}] ` : '';
    console.error(`${contextStr}Error:`, getDetailedErrorMessage(error));
  }
}

/**
 * Create a custom error from API response
 */
export class APIRequestError extends Error {
  constructor(
    public apiError: APIError,
    message?: string
  ) {
    super(message || getErrorMessage(apiError));
    this.name = 'APIRequestError';
  }

  get code(): string {
    return this.apiError.error.code;
  }

  get details(): Record<string, any> | undefined {
    return this.apiError.error.details;
  }
}

/**
 * Create error from HTTP response
 */
export async function createErrorFromResponse(response: Response): Promise<APIRequestError> {
  try {
    const data = await response.json();
    if (isAPIError(data)) {
      return new APIRequestError(data);
    }
  } catch (e) {
    // Failed to parse JSON
  }

  // Fallback error
  return new APIRequestError({
    error: {
      code: ErrorCode.INTERNAL_ERROR,
      message: `HTTP ${response.status}: ${response.statusText}`,
    },
  });
}
