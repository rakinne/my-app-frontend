import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Smartphone } from 'lucide-react';

interface PhoneInputProps {
  onSubmit: (phoneNumber: string) => void;
  isLoading: boolean;
  mode?: 'signin' | 'signup';
}

export const PhoneInput = ({ onSubmit, isLoading, mode = 'signin' }: PhoneInputProps) => {
  const [phoneNumber, setPhoneNumber] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (phoneNumber.length >= 10) {
      onSubmit(phoneNumber);
    }
  };

  const formatPhoneNumber = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    if (numbers.length <= 3) return numbers;
    if (numbers.length <= 6) return `(${numbers.slice(0, 3)}) ${numbers.slice(3)}`;
    return `(${numbers.slice(0, 3)}) ${numbers.slice(3, 6)}-${numbers.slice(6, 10)}`;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhoneNumber(e.target.value);
    setPhoneNumber(formatted);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 animate-slide-up">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-cyber border border-primary/50 mb-4">
          <Smartphone className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight">
          {mode === 'signup' ? 'Create Account' : 'Welcome Back'}
        </h1>
        <p className="text-muted-foreground">
          {mode === 'signup' 
            ? 'Enter your phone number to create your XRP ledger account' 
            : 'Enter your phone number to continue'}
        </p>
      </div>

      <div className="space-y-4">
        <Input
          type="tel"
          placeholder="(555) 123-4567"
          value={phoneNumber}
          onChange={handleChange}
          maxLength={14}
          className="h-14 text-lg text-center bg-input border-border focus:border-primary transition-all"
          autoFocus
        />

        <Button
          type="submit"
          variant="cyber"
          size="xl"
          className="w-full"
          disabled={phoneNumber.length < 14 || isLoading}
        >
          {isLoading ? 'Sending Code...' : mode === 'signup' ? 'Create Account' : 'Send Code'}
        </Button>
      </div>

      <p className="text-xs text-center text-muted-foreground">
        We'll send you a verification code via SMS
      </p>
    </form>
  );
};
