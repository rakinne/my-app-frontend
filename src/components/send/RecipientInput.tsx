import { Input } from '@/components/ui/input';
import { User } from 'lucide-react';

interface RecipientInputProps {
  value: string;
  onChange: (value: string) => void;
  onFocus?: () => void;
}

export const RecipientInput = ({ value, onChange, onFocus }: RecipientInputProps) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Format phone number - only allow digits, spaces, dashes, parentheses, and plus
    const formatted = e.target.value.replace(/[^\d\s\-\(\)\+]/g, '');
    onChange(formatted);
  };

  return (
    <div className="relative">
      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">
        <User className="w-5 h-5" />
      </div>
      <Input
        type="tel"
        placeholder="Enter phone number"
        value={value}
        onChange={handleChange}
        onFocus={onFocus}
        className="h-14 pl-12 text-lg bg-input border-border focus:border-primary transition-all"
      />
    </div>
  );
};
