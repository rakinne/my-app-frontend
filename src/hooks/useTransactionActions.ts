import { useAuth } from '@/contexts/AuthContext';
import { useTransactions } from '@/contexts/TransactionsContext';
import { toast } from 'sonner';
import { bitesToDollars, bitesToXRP } from '@/lib/format';
import { useNavigate } from 'react-router-dom';

export const useTransactionActions = () => {
  const { updateBalance } = useAuth();
  const { addTransaction } = useTransactions();
  const navigate = useNavigate();

  const sendBites = (bites: number, recipientName: string) => {
    updateBalance(-bites);

    addTransaction({
      type: 'sent',
      title: `Sent to ${recipientName}`,
      bites: -bites,
      xrp: -bitesToXRP(bites),
      recipient: recipientName,
    });

    toast.success(`Sent ${bites} Bites ($${bitesToDollars(bites)})!`, {
      description: `Your love has been delivered to ${recipientName} ❤️`,
      duration: 3000,
      className: 'animate-scale-in',
      action: {
        label: 'View Activity',
        onClick: () => navigate('/transactions'),
      },
    });
  };

  const purchaseBites = async (bites: number) => {
    // Simulate XRP transaction processing
    await new Promise(resolve => setTimeout(resolve, 1500));

    updateBalance(bites);

    addTransaction({
      type: 'received',
      title: 'Purchased Bites',
      bites: bites,
      xrp: bitesToXRP(bites),
    });

    toast.success(`Added ${bites.toLocaleString()} Bites!`, {
      description: `$${bitesToDollars(bites)} worth of XRP converted successfully ❤️`,
      duration: 3000,
      className: 'animate-scale-in',
    });
  };

  return { sendBites, purchaseBites };
};
