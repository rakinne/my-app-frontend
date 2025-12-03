import { useAuth } from '@/contexts/AuthContext';
import { Wallet } from 'lucide-react';
import { useXrpRate, bitesToUsd, bitesToXrp } from '@/hooks/useXrpRate';

export const Balance = () => {
  const { user } = useAuth();
  const { usdPerXrp, isLive } = useXrpRate();

  const bites = user?.balance || 0;
  const dollars = bitesToUsd(bites).toFixed(2);
  const xrp = bitesToXrp(bites, usdPerXrp).toFixed(4);

  return (
    <div className="text-center space-y-2 py-8 animate-slide-up">
      <div className="inline-flex items-center gap-2 text-muted-foreground mb-2">
        <Wallet className="w-4 h-4" />
        <span className="text-sm">Your Balance</span>
      </div>
      <div className="text-5xl font-bold tracking-tight">
        <span className="text-primary">{bites.toLocaleString()} Bites</span>
      </div>
      <p className="text-xs text-muted-foreground">
        ${dollars} USD ({xrp} XRP @ ${usdPerXrp.toFixed(2)}/XRP{isLive ? '' : '*'})
      </p>
    </div>
  );
};
