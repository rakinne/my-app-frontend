export interface User {
  id: string;
  phoneNumber: string;
  role: 'admin' | 'user';
  balance: number; // Balance in Bites (1 Bite = 1¢)
}

export interface Contact {
  id: string;
  name: string;
  phoneNumber: string;
  avatar?: string;
  lastTransaction?: Date;
  isRegistered: boolean; // Whether the contact has a LoveBites account
  invitedAt?: Date; // When the contact was invited (if not registered)
}

export interface Transaction {
  id: string;
  fromUserId: string;
  toPhoneNumber: string;
  amount: number;
  timestamp: Date;
  status: 'pending' | 'completed' | 'failed';
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}
