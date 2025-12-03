export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export const ENDPOINTS = {
  TRANSFERS: '/api/transfers',
  BALANCE: '/api/balance',
  HISTORY: '/api/history',
  CONTACTS: '/api/contacts',
  INVITES: '/api/contacts/invites',
  USERS_ONBOARD: '/api/users/onboard',
  RATES: '/api/rates',
  HEALTH: '/health',
} as const;

