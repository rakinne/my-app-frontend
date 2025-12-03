import { createContext, useContext, useState, ReactNode } from 'react';
import { formatDate } from '@/lib/format';

export interface TransactionItem {
  id: string;
  type: 'received' | 'sent';
  title: string;
  date: string;
  bites: number;
  xrp: number;
  recipient?: string;
}

interface TransactionsContextType {
  transactions: TransactionItem[];
  addTransaction: (transaction: Omit<TransactionItem, 'id' | 'date'>) => void;
}

const TransactionsContext = createContext<TransactionsContextType | undefined>(undefined);

// Mock initial transactions
const initialTransactions: TransactionItem[] = [
  {
    id: '1',
    type: 'received',
    title: 'Received LoveBite',
    date: formatDate(),
    bites: 100,
    xrp: 0.03,
  },
];

export const TransactionsProvider = ({ children }: { children: ReactNode }) => {
  const [transactions, setTransactions] = useState<TransactionItem[]>(initialTransactions);

  const addTransaction = (transaction: Omit<TransactionItem, 'id' | 'date'>) => {
    const newTransaction: TransactionItem = {
      ...transaction,
      id: Date.now().toString(),
      date: formatDate(),
    };
    
    setTransactions(prev => [newTransaction, ...prev]);
  };

  return (
    <TransactionsContext.Provider value={{ transactions, addTransaction }}>
      {children}
    </TransactionsContext.Provider>
  );
};

export const useTransactions = () => {
  const context = useContext(TransactionsContext);
  if (context === undefined) {
    throw new Error('useTransactions must be used within a TransactionsProvider');
  }
  return context;
};
