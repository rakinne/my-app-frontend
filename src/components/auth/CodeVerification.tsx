import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowLeft, Shield } from 'lucide-react';

interface CodeVerificationProps {
  phoneNumber: string;
  onSubmit: (code: string) => void;
  onBack: () => void;
  isLoading: boolean;
}

export const CodeVerification = ({ phoneNumber, onSubmit, onBack, isLoading }: CodeVerificationProps) => {
  const [code, setCode] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length === 6) {
      onSubmit(code);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 6);
    setCode(value);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 animate-slide-up">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      <div className="text-center space-y-2">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-cyber border border-primary/50 mb-4">
          <Shield className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight">Enter Code</h1>
        <p className="text-muted-foreground">
          We sent a code to <span className="text-foreground font-medium">{phoneNumber}</span>
        </p>
      </div>

      <div className="space-y-4">
        <Input
          type="text"
          inputMode="numeric"
          placeholder="000000"
          value={code}
          onChange={handleChange}
          maxLength={6}
          className="h-14 text-2xl text-center tracking-widest bg-input border-border focus:border-primary transition-all font-mono"
          autoFocus
        />

        <Button
          type="submit"
          variant="cyber"
          size="xl"
          className="w-full"
          disabled={code.length !== 6 || isLoading}
        >
          {isLoading ? 'Verifying...' : 'Verify & Login'}
        </Button>
      </div>

      <p className="text-xs text-center text-muted-foreground">
        Didn't receive a code? <button type="button" className="text-primary hover:underline">Resend</button>
      </p>
    </form>
  );
};
