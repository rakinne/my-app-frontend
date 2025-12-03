import { Send, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState } from 'react';

interface SendButtonProps {
  amount: number;
  onSend: () => void;
  disabled: boolean;
}

export const SendButton = ({ amount, onSend, disabled }: SendButtonProps) => {
  const [isAnimating, setIsAnimating] = useState(false);

  const handleSend = () => {
    setIsAnimating(true);
    onSend();
    setTimeout(() => setIsAnimating(false), 1000);
  };

  return (
    <div className="relative">
      <Button
        onClick={handleSend}
        disabled={disabled}
        variant="send"
        size="xl"
        className={`w-full group relative overflow-hidden transition-all ${!disabled ? 'animate-pulse-glow' : ''}`}
      >
        <span className="relative z-10 flex items-center justify-center gap-3 text-lg font-bold">
          Send {amount} Bites
          <Send className={`w-5 h-5 transition-all duration-300 ${
            isAnimating ? 'translate-x-12 -translate-y-12 scale-150 opacity-0' : 'group-hover:translate-x-1 group-hover:-translate-y-1'
          }`} />
        </span>
      </Button>
      
      {isAnimating && (
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
          {[...Array(8)].map((_, i) => (
            <Heart
              key={i}
              className="absolute w-5 h-5 text-primary fill-current"
              style={{
                animation: `fade-out 1s ease-out forwards`,
                transform: `rotate(${i * 45}deg) translateY(0px)`,
                animationDelay: `${i * 0.05}s`,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};
