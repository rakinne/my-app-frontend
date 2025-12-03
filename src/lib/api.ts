import { API_URL } from './config';
import { APIRequestOptions } from './api-types';
import { createErrorFromResponse, logError } from './errors';

/**
 * Wrapper around fetch to handle API calls with authentication and error handling.
 *
 * Features:
 * - Automatic JWT token injection from Authorization header
 * - Idempotency key support for mutation operations
 * - Standardized error handling with user-friendly messages
 * - Type-safe with APIRequestOptions
 *
 * @param endpoint - The API endpoint to call (e.g., '/api/balance')
 * @param options - API request options
 * @returns Parsed JSON response
 * @throws APIRequestError with standardized error format
 *
 * @example
 * ```typescript
 * import { useSession } from '@descope/react-sdk';
 *
 * const { sessionToken } = useSession();
 * const balance = await apiFetch('/api/balance', { token: sessionToken });
 * ```
 */
export async function apiFetch<T = any>(
  endpoint: string,
  options: APIRequestOptions = {}
): Promise<T> {
  const { token, method = 'GET', body, headers = {}, idempotencyKey } = options;

  // Build headers
  const requestHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-API-Version': '1.0',
    ...headers,
  };

  // Add Authorization header if token provided
  if (token) {
    requestHeaders['Authorization'] = `Bearer ${token}`;
  }

  // Add Idempotency-Key header if provided
  if (idempotencyKey) {
    requestHeaders['Idempotency-Key'] = idempotencyKey;
  }

  // Build request config
  const config: RequestInit = {
    method,
    headers: requestHeaders,
    ...(body ? { body: JSON.stringify(body) } : {}),
  };

  try {
    // Make request
    const response = await fetch(`${API_URL}${endpoint}`, config);

    // Handle non-ok responses
    if (!response.ok) {
      const error = await createErrorFromResponse(response);
      logError(error, `API ${method} ${endpoint}`);
      throw error;
    }

    // Parse and return JSON
    const data = await response.json();
    return data as T;

  } catch (error) {
    // Re-throw API errors
    if (error instanceof Error && error.name === 'APIRequestError') {
      throw error;
    }

    // Handle network errors
    if (error instanceof TypeError && error.message.includes('fetch')) {
      logError(error, `Network error: ${method} ${endpoint}`);
      throw new Error('Network error. Please check your connection and try again.');
    }

    // Handle JSON parsing errors
    if (error instanceof SyntaxError) {
      logError(error, `JSON parse error: ${method} ${endpoint}`);
      throw new Error('Invalid response from server.');
    }

    // Re-throw unknown errors
    logError(error, `Unknown error: ${method} ${endpoint}`);
    throw error;
  }
}
