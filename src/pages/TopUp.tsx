import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Header } from '@/components/layout/Header';
import { Balance } from '@/components/layout/Balance';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { BackButton } from '@/components/ui/back-button';
import { useAuth } from '@/contexts/AuthContext';
import { useTransactionActions } from '@/hooks/useTransactionActions';
import { bitesToDollars } from '@/lib/format';
import { Wallet } from 'lucide-react';

const PRESET_AMOUNTS = [
  { xrp: 10, bites: 1000, label: '$10' },
  { xrp: 25, bites: 2500, label: '$25' },
  { xrp: 50, bites: 5000, label: '$50' },
  { xrp: 100, bites: 10000, label: '$100' },
];

const TopUp = () => {
  const { isAuthenticated } = useAuth();
  const { purchaseBites } = useTransactionActions();
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null);
  const [customBites, setCustomBites] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const handlePresetSelect = (bites: number) => {
    setSelectedAmount(bites);
    setCustomBites('');
  };

  const handleCustomChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^0-9]/g, '');
    setCustomBites(value);
    setSelectedAmount(value ? parseInt(value) : null);
  };

  const handlePurchase = async () => {
    if (!selectedAmount || selectedAmount <= 0) return;

    setIsProcessing(true);
    await purchaseBites(selectedAmount);
    setIsProcessing(false);
    
    // Reset form
    setSelectedAmount(null);
    setCustomBites('');
  };

  const isReadyToPurchase = selectedAmount && selectedAmount > 0;

  return (
    <div className="min-h-screen bg-gradient-glow pb-8">
      <Header />
      
      <main className="container max-w-md mx-auto px-4 pt-20">
        <BackButton className="mb-4" />

        <Balance />

        <div className="space-y-6 mt-8">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 text-primary mb-2">
              <Wallet className="w-5 h-5" />
              <h2 className="text-lg font-semibold">Add Bites</h2>
            </div>
            <p className="text-sm text-muted-foreground">
              Purchase Bites using XRP to send more love
            </p>
          </div>

          {/* Preset Amounts */}
          <div className="space-y-4 animate-slide-up">
            <h3 className="text-sm font-medium text-muted-foreground text-center">
              Quick Add
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {PRESET_AMOUNTS.map((preset) => (
                <Button
                  key={preset.bites}
                  variant={selectedAmount === preset.bites ? 'default' : 'outline'}
                  onClick={() => handlePresetSelect(preset.bites)}
                  className="h-24 flex flex-col gap-1 hover-scale"
                >
                  <span className="text-2xl font-bold">{preset.label}</span>
                  <span className="text-xs opacity-80">
                    {preset.bites.toLocaleString()} Bites
                  </span>
                </Button>
              ))}
            </div>
          </div>

          {/* Custom Amount */}
          <div className="space-y-3 animate-slide-up">
            <h3 className="text-sm font-medium text-muted-foreground text-center">
              Custom Amount
            </h3>
            <Input
              type="text"
              inputMode="numeric"
              placeholder="Enter Bites amount"
              value={customBites}
              onChange={handleCustomChange}
              className="h-14 text-2xl text-center bg-input border-border focus:border-primary transition-all"
            />
            {customBites && (
              <p className="text-xs text-center text-muted-foreground">
                ≈ ${bitesToDollars(parseInt(customBites))} XRP
              </p>
            )}
          </div>

          {/* Purchase Button */}
          <div className="pt-4">
            <Button
              onClick={handlePurchase}
              disabled={!isReadyToPurchase || isProcessing}
              className="w-full h-14 text-lg font-semibold shadow-neon hover:shadow-neon-strong transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              size="lg"
            >
              {isProcessing ? (
                <>
                  <div className="w-5 h-5 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin mr-2" />
                  Processing...
                </>
              ) : (
                <>
                  <Wallet className="w-5 h-5 mr-2" />
                  Purchase {selectedAmount ? selectedAmount.toLocaleString() : '0'} Bites
                </>
              )}
            </Button>
          </div>

          {/* Info */}
          <div className="pt-4 text-center space-y-2">
            <p className="text-xs text-muted-foreground">
              Powered by XRP Ledger
            </p>
            <div className="flex items-center justify-center gap-2">
              <div className="w-2 h-2 rounded-full bg-neon-green animate-pulse-glow" />
              <span className="text-xs text-muted-foreground">Secure Transaction</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default TopUp;
