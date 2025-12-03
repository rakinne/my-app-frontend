import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { useDescope, useSession, useUser } from '@descope/react-sdk';
import { AuthState, User } from '@/lib/types';
import { toast } from '@/hooks/use-toast';
import { apiFetch } from '@/lib/api';

interface AuthContextType extends AuthState {
  login: (phoneNumber: string, code: string, isSignUp?: boolean) => Promise<void>;
  logout: () => void;
  requestCode: (phoneNumber: string) => Promise<void>;
  updateBalance: (amount: number) => void;
  shouldShowOnboarding: boolean;
  completeOnboarding: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const descopeSdk = useDescope();
  const { isAuthenticated, isSessionLoading, sessionToken } = useSession();
  const { user: descopeUser } = useUser();

  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [shouldShowOnboarding, setShouldShowOnboarding] = useState(false);
  const [isNewUser, setIsNewUser] = useState(false);

  // Track if we've already called the backend for this session
  const onboardingAttempted = useRef<string | null>(null);

  // Sync Descope user with backend and local state
  useEffect(() => {
    const syncUser = async () => {
      // Wait for all required data to be available
      if (!isAuthenticated || !descopeUser || !sessionToken) {
        if (!isAuthenticated && !isSessionLoading) {
          setUser(null);
          onboardingAttempted.current = null;
        }
        return;
      }

      const phoneNumber = descopeUser.phone || descopeUser.loginIds?.[0] || '';
      const userId = descopeUser.userId;

      // Skip if we've already attempted onboarding for this user
      if (onboardingAttempted.current === userId) {
        return;
      }

      // Check if user is already in local state
      if (user?.id === userId) {
        return;
      }

      // Mark that we're attempting onboarding
      onboardingAttempted.current = userId;
      setIsLoading(true);

      try {
        // Call backend to create/retrieve user
        const response = await apiFetch<{
          user_id: string;
          phone_number: string;
          display_name: string;
          xrp_address: string;
          balance_bites: number;
          balance_usd: number;
          balance_xrp: number;
          created_at: string;
          role: 'admin' | 'user';
        }>('/api/users/onboard', {
          method: 'POST',
          token: sessionToken,
          body: { phone_number: phoneNumber }
        });

        // Create user from backend response
        const appUser: User = {
          id: response.user_id,
          phoneNumber: response.phone_number,
          role: response.role,
          balance: response.balance_bites
        };

        setUser(appUser);
        localStorage.setItem('user', JSON.stringify(appUser));

        // Show onboarding for new users (created within last 10 seconds)
        const createdTime = new Date(response.created_at).getTime();
        const isRecentlyCreated = Date.now() - createdTime < 10000;
        if (isRecentlyCreated && isNewUser) {
          setShouldShowOnboarding(true);
          setIsNewUser(false);
        }

      } catch (error) {
        console.error('Backend onboarding failed, using local fallback:', error);

        // Fallback to local-only user (still functional, just not synced with backend)
        const storedUser = localStorage.getItem('user');
        let existingBalance = 15000; // Default balance

        if (storedUser) {
          try {
            const parsed = JSON.parse(storedUser);
            if (parsed.id === userId) {
              existingBalance = parsed.balance;
            }
          } catch {
            // Ignore parse errors
          }
        }

        const appUser: User = {
          id: userId,
          phoneNumber,
          role: (descopeUser.customAttributes?.role as 'admin' | 'user') || 'user',
          balance: existingBalance
        };

        setUser(appUser);
        localStorage.setItem('user', JSON.stringify(appUser));

        // Don't show error toast - the app still works, just without backend sync
        // User can refresh to retry backend connection
      } finally {
        setIsLoading(false);
      }
    };

    syncUser();
  }, [isAuthenticated, descopeUser, isSessionLoading, sessionToken, isNewUser, user?.id]);

  // Send OTP code via SMS
  const requestCode = async (phoneNumber: string) => {
    setIsLoading(true);
    try {
      // Format phone number (remove formatting for API)
      const cleanPhone = phoneNumber.replace(/\D/g, '');
      const formattedPhone = cleanPhone.startsWith('1') ? `+${cleanPhone}` : `+1${cleanPhone}`;
      
      const resp = await descopeSdk.otp.signUpOrIn.sms(formattedPhone);
      
      if (!resp.ok) {
        toast({
          variant: "destructive",
          title: "Error",
          description: resp.error?.errorMessage || "Failed to send verification code"
        });
        throw new Error(resp.error?.errorMessage || "Failed to send code");
      }
      
      setIsNewUser(true); // Mark as potentially new user
    } catch (error) {
      console.error('Error sending OTP:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Verify OTP code
  const login = async (phoneNumber: string, code: string, _isSignUp: boolean = false) => {
    setIsLoading(true);
    try {
      // Format phone number
      const cleanPhone = phoneNumber.replace(/\D/g, '');
      const formattedPhone = cleanPhone.startsWith('1') ? `+${cleanPhone}` : `+1${cleanPhone}`;
      
      const resp = await descopeSdk.otp.verify.sms(formattedPhone, code);
      
      if (!resp.ok) {
        toast({
          variant: "destructive",
          title: "Verification Failed",
          description: resp.error?.errorMessage || "Invalid verification code"
        });
        throw new Error(resp.error?.errorMessage || "Verification failed");
      }
      
      // Session is now managed by Descope
      // User state will be updated via useEffect above
    } catch (error) {
      console.error('Error verifying OTP:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      await descopeSdk.logout();
      setUser(null);
      localStorage.removeItem('user');
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  const updateBalance = (amount: number) => {
    if (user) {
      const updatedUser = { ...user, balance: user.balance + amount };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
    }
  };

  const completeOnboarding = () => {
    setShouldShowOnboarding(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading: isLoading || isSessionLoading,
        login,
        logout,
        requestCode,
        updateBalance,
        shouldShowOnboarding,
        completeOnboarding,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
