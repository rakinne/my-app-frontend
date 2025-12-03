/**
 * LoveBites API Type Definitions
 *
 * Type-safe interfaces matching the API contract specified in docs/api-contract.md
 * All fields use snake_case to match backend API responses
 *
 * @version 1.0.0
 */

// ============================================================================
// Common Types
// ============================================================================

/**
 * Phone number in E.164 format
 * @example "+12025551234"
 */
export type PhoneNumber = string;

/**
 * ISO 8601 timestamp with UTC timezone
 * @example "2025-11-22T14:30:00Z"
 */
export type Timestamp = string;

/**
 * UUID v4 identifier
 * @example "550e8400-e29b-41d4-a716-446655440000"
 */
export type UUID = string;

/**
 * Transaction status
 */
export type TransactionStatus = 'PENDING' | 'COMPLETED' | 'FAILED';

/**
 * User role
 */
export type UserRole = 'user' | 'admin';

/**
 * Transaction type from user's perspective
 */
export type TransactionType = 'sent' | 'received';

/**
 * Timeframe for balance history
 */
export type Timeframe = '24H' | '1W' | '1M' | '6M' | '1Y' | 'ALL';

/**
 * API environment
 */
export type Environment = 'development' | 'production' | 'test';

/**
 * XRPL network
 */
export type XRPLNetwork = 'testnet' | 'mainnet';

// ============================================================================
// Balance API
// ============================================================================

/**
 * Current balance response
 * GET /api/balance
 */
export interface Balance {
  /** Balance in Bites (1 Bite = 1¢) */
  balance_bites: number;
  /** Balance in XRP */
  balance_xrp: number;
  /** Balance in USD */
  balance_usd: number;
  /** ISO 8601 timestamp of last balance update */
  last_updated: Timestamp;
}

/**
 * Historical balance data point
 */
export interface BalanceDataPoint {
  /** ISO 8601 timestamp */
  timestamp: Timestamp;
  /** Balance in Bites at this point in time */
  balance_bites: number;
  /** USD equivalent */
  balance_usd: number;
}

/**
 * Balance history response
 * GET /api/balance/history?timeframe={timeframe}
 */
export interface BalanceHistory {
  /** The requested timeframe */
  timeframe: Timeframe;
  /** Historical balance snapshots */
  data_points: BalanceDataPoint[];
  /** How data was sampled (hourly, daily, weekly, monthly) */
  sampling_interval: string;
}

// ============================================================================
// Transfer API
// ============================================================================

/**
 * Create transfer request
 * POST /api/transfers
 */
export interface CreateTransferRequest {
  /** Recipient phone in E.164 format */
  to_phone_number: PhoneNumber;
  /** Amount to send in Bites (1-10,000) */
  amount_bites: number;
  /** Optional transfer memo (max 200 chars) */
  note?: string;
}

/**
 * Transfer response
 * POST /api/transfers
 * GET /api/transfers/{transaction_id}
 */
export interface Transfer {
  /** Unique transaction UUID */
  transaction_id: UUID;
  /** Sender user ID */
  from_user_id: string;
  /** Recipient phone number */
  to_phone_number: PhoneNumber;
  /** Recipient user ID (null if unregistered) */
  to_user_id: string | null;
  /** Amount sent in Bites */
  amount_bites: number;
  /** Amount sent in XRP */
  amount_xrp: number;
  /** Transaction status */
  status: TransactionStatus;
  /** XRPL transaction hash (null if pending/failed) */
  xrp_transaction_hash: string | null;
  /** ISO 8601 timestamp when created */
  created_at: Timestamp;
  /** ISO 8601 timestamp when completed (null if pending/failed) */
  completed_at: Timestamp | null;
  /** Transfer memo (null if no note) */
  note: string | null;
  /** Whether recipient has LoveBites account */
  recipient_registered: boolean;
}

// ============================================================================
// Transaction History API
// ============================================================================

/**
 * Transaction item in history/activity feed
 * Used in GET /api/history response
 */
export interface TransactionItem {
  /** Transaction UUID */
  transaction_id: UUID;
  /** Transaction type from user's perspective */
  type: TransactionType;
  /** Other party's phone number */
  counterparty_phone: PhoneNumber;
  /** Other party's display name (null if unknown) */
  counterparty_name: string | null;
  /** SIGNED amount in Bites (negative for sent, positive for received) */
  amount_bites: number;
  /** SIGNED amount in XRP */
  amount_xrp: number;
  /** SIGNED amount in USD */
  amount_usd: number;
  /** Transaction status */
  status: TransactionStatus;
  /** ISO 8601 timestamp */
  created_at: Timestamp;
  /** Transfer memo (null if no note) */
  note: string | null;
}

/**
 * Transaction history response
 * GET /api/history?limit={limit}&offset={offset}
 */
export interface TransactionHistory {
  /** List of transactions (most recent first) */
  transactions: TransactionItem[];
  /** Total transactions available */
  total_count: number;
  /** Limit used for this request */
  limit: number;
  /** Offset used for this request */
  offset: number;
  /** Whether more transactions are available */
  has_more: boolean;
}

// ============================================================================
// Contacts API
// ============================================================================

/**
 * Contact in contact list
 */
export interface Contact {
  /** Contact UUID */
  contact_id: string;
  /** User ID if registered (null if unregistered) */
  user_id: string | null;
  /** Contact's phone number (E.164) */
  phone_number: PhoneNumber;
  /** Contact's display name */
  display_name: string;
  /** Whether contact has LoveBites account */
  is_registered: boolean;
  /** Most recent transaction timestamp (null if no transactions) */
  last_transaction_at: Timestamp | null;
  /** Number of transactions with this contact */
  transaction_count: number;
  /** When invite was sent (null if registered or not invited) */
  invited_at: Timestamp | null;
}

/**
 * Contact list response
 * GET /api/contacts
 */
export interface ContactList {
  /** List of contacts sorted by recent transactions */
  contacts: Contact[];
}

/**
 * Create invite request
 * POST /api/contacts/invites
 */
export interface CreateInviteRequest {
  /** Phone number in E.164 format */
  phone_number: PhoneNumber;
  /** Display name for contact */
  contact_name: string;
}

/**
 * Invite response
 * POST /api/contacts/invites
 */
export interface Invite {
  /** Invite UUID */
  id: string;
  /** Invitee phone number */
  invitee_phone_number: PhoneNumber;
  /** Contact display name */
  invitee_name: string | null;
  /** ISO 8601 timestamp when invite was sent */
  invited_at: Timestamp;
  /** Whether SMS invite was successfully sent via Descope */
  invite_sent: boolean;
  /** Descope user ID if created */
  descope_user_id: string | null;
  /** Status message */
  message: string;
}

// ============================================================================
// User Onboarding API
// ============================================================================

/**
 * Onboard user request
 * POST /api/users/onboard
 */
export interface OnboardUserRequest {
  /** User's phone number (E.164) */
  phone_number: PhoneNumber;
  /** User's preferred display name (optional) */
  display_name?: string;
}

/**
 * User response
 * POST /api/users/onboard
 */
export interface User {
  /** Unique user ID */
  user_id: string;
  /** User's phone number */
  phone_number: PhoneNumber;
  /** User's display name */
  display_name: string;
  /** Public XRP wallet address */
  xrp_address: string;
  /** Initial balance in Bites */
  balance_bites: number;
  /** Initial balance in XRP */
  balance_xrp: number;
  /** Initial balance in USD */
  balance_usd: number;
  /** ISO 8601 timestamp when account was created */
  created_at: Timestamp;
  /** User role */
  role: UserRole;
}

// ============================================================================
// Health Check API
// ============================================================================

/**
 * Health check response
 * GET /health
 */
export interface HealthCheck {
  /** Service health status */
  status: 'healthy' | 'unhealthy';
  /** Environment (development, production, test) */
  environment: Environment;
  /** XRPL network (testnet, mainnet) */
  xrpl_network: XRPLNetwork;
  /** API version */
  version: string;
  /** Current server time (ISO 8601) */
  timestamp: Timestamp;
}

// ============================================================================
// Error Types
// ============================================================================

/**
 * Error code enum
 */
export enum ErrorCode {
  // Authentication errors
  INVALID_TOKEN = 'INVALID_TOKEN',
  MISSING_TOKEN = 'MISSING_TOKEN',

  // Authorization errors
  FORBIDDEN = 'FORBIDDEN',

  // Resource errors
  NOT_FOUND = 'NOT_FOUND',

  // Validation errors
  INVALID_PHONE_NUMBER = 'INVALID_PHONE_NUMBER',
  INVALID_AMOUNT = 'INVALID_AMOUNT',
  INSUFFICIENT_BALANCE = 'INSUFFICIENT_BALANCE',

  // Conflict errors
  DUPLICATE_IDEMPOTENCY_KEY = 'DUPLICATE_IDEMPOTENCY_KEY',
  USER_ALREADY_EXISTS = 'USER_ALREADY_EXISTS',
  CONTACT_ALREADY_REGISTERED = 'CONTACT_ALREADY_REGISTERED',

  // Rate limiting
  RATE_LIMIT_EXCEEDED = 'RATE_LIMIT_EXCEEDED',

  // Server errors
  XRPL_ERROR = 'XRPL_ERROR',
  DATABASE_ERROR = 'DATABASE_ERROR',
  SMS_SERVICE_ERROR = 'SMS_SERVICE_ERROR',
  INTERNAL_ERROR = 'INTERNAL_ERROR',
}

/**
 * API error response
 */
export interface APIError {
  error: {
    /** Machine-readable error code */
    code: ErrorCode | string;
    /** Human-readable error message */
    message: string;
    /** Additional error context */
    details?: Record<string, any>;
  };
}

/**
 * Type guard to check if response is an error
 */
export function isAPIError(response: any): response is APIError {
  return (
    typeof response === 'object' &&
    response !== null &&
    'error' in response &&
    typeof response.error === 'object' &&
    'code' in response.error &&
    'message' in response.error
  );
}

// ============================================================================
// API Request Options
// ============================================================================

/**
 * Options for API requests
 */
export interface APIRequestOptions {
  /** JWT token from Descope */
  token?: string;
  /** HTTP method */
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  /** Request body (will be JSON.stringify'd) */
  body?: any;
  /** Additional headers */
  headers?: Record<string, string>;
  /** Idempotency key for mutation operations */
  idempotencyKey?: string;
}

// ============================================================================
// Pagination Types
// ============================================================================

/**
 * Pagination parameters
 */
export interface PaginationParams {
  /** Number of items to return (default: 50, max: 100) */
  limit?: number;
  /** Pagination offset (default: 0) */
  offset?: number;
}

/**
 * Pagination metadata
 */
export interface PaginationMeta {
  /** Total items available */
  total_count: number;
  /** Limit used for this request */
  limit: number;
  /** Offset used for this request */
  offset: number;
  /** Whether more items are available */
  has_more: boolean;
}

// ============================================================================
// Helper Types
// ============================================================================

/**
 * Utility type to extract data from paginated response
 */
export type PaginatedData<T> = T & PaginationMeta;

/**
 * Utility type for API response with loading/error states
 */
export interface APIResponse<T> {
  data: T | null;
  error: APIError | null;
  isLoading: boolean;
}

// ============================================================================
// Validation Constants
// ============================================================================

/**
 * Validation constraints
 */
export const API_CONSTRAINTS = {
  /** Min/max Bites per transfer */
  TRANSFER: {
    MIN_BITES: 1,
    MAX_BITES: 10000,
  },
  /** Note max length */
  NOTE_MAX_LENGTH: 200,
  /** Contact name max length */
  CONTACT_NAME_MAX_LENGTH: 100,
  /** Pagination limits */
  PAGINATION: {
    DEFAULT_LIMIT: 50,
    MAX_LIMIT: 100,
  },
  /** Phone number validation */
  PHONE: {
    /** E.164 regex pattern */
    PATTERN: /^\+[1-9]\d{9,14}$/,
    /** Min length (including +) */
    MIN_LENGTH: 11,
    /** Max length (including +) */
    MAX_LENGTH: 16,
  },
} as const;

// ============================================================================
// Type Exports
// ============================================================================

/**
 * Union type of all possible API responses
 */
export type APIResponseData =
  | Balance
  | BalanceHistory
  | Transfer
  | TransactionHistory
  | ContactList
  | Invite
  | User
  | HealthCheck
  | APIError;

/**
 * Union type of all possible API request bodies
 */
export type APIRequestBody =
  | CreateTransferRequest
  | CreateInviteRequest
  | OnboardUserRequest;
