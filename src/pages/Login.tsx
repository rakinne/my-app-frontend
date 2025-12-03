import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { PhoneInput } from '@/components/auth/PhoneInput';
import { CodeVerification } from '@/components/auth/CodeVerification';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';

type AuthStep = 'phone' | 'code';
type AuthMode = 'signin' | 'signup';

const Login = () => {
  const [step, setStep] = useState<AuthStep>('phone');
  const [mode, setMode] = useState<AuthMode>('signup');
  const [phoneNumber, setPhoneNumber] = useState('');
  const { isAuthenticated, isLoading, requestCode, login } = useAuth();

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handlePhoneSubmit = async (phone: string) => {
    setPhoneNumber(phone);
    await requestCode(phone);
    setStep('code');
  };

  const handleCodeSubmit = async (code: string) => {
    await login(phoneNumber, code, mode === 'signup');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-glow">
      <div className="w-full max-w-md p-8 bg-card/50 backdrop-blur-xl rounded-2xl border border-border shadow-neon">
        {step === 'phone' ? (
          <>
            <div className="flex gap-2 mb-6">
              <Button
                variant={mode === 'signup' ? 'cyber' : 'outline'}
                className="flex-1"
                onClick={() => setMode('signup')}
              >
                Sign Up
              </Button>
              <Button
                variant={mode === 'signin' ? 'cyber' : 'outline'}
                className="flex-1"
                onClick={() => setMode('signin')}
              >
                Sign In
              </Button>
            </div>
            <PhoneInput 
              onSubmit={handlePhoneSubmit} 
              isLoading={isLoading}
              mode={mode}
            />
          </>
        ) : (
          <CodeVerification
            phoneNumber={phoneNumber}
            onSubmit={handleCodeSubmit}
            onBack={() => setStep('phone')}
            isLoading={isLoading}
          />
        )}
      </div>
    </div>
  );
};

export default Login;
