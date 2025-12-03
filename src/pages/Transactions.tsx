import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Header } from '@/components/layout/Header';
import { BackButton } from '@/components/ui/back-button';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useTransactions } from '@/contexts/TransactionsContext';
import { useInviteTracking } from '@/hooks/useInviteTracking';
import { useInviteActions } from '@/hooks/useInviteActions';
import { useBalanceHistory } from '@/hooks/useBalance';
import { Send, ArrowDown, Mail, UserPlus, Clock, Loader2 } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { bitesToDollars } from '@/lib/format';
import { formatDistanceToNow, format } from 'date-fns';
import { Timeframe } from '@/lib/api-types';

// Supported time ranges matching backend API
const TIME_RANGES: Timeframe[] = ['24H', '1W', '1M', '6M', '1Y', 'ALL'];

/**
 * Format timestamp for chart display based on timeframe
 */
function formatChartTime(timestamp: string, timeframe: Timeframe): string {
  const date = new Date(timestamp);
  switch (timeframe) {
    case '24H':
      return format(date, 'HH:mm');
    case '1W':
      return format(date, 'EEE');
    case '1M':
      return format(date, 'MMM d');
    case '6M':
    case '1Y':
      return format(date, 'MMM');
    case 'ALL':
      return format(date, 'MMM yyyy');
    default:
      return format(date, 'MMM d');
  }
}

const Transactions = () => {
  const { isAuthenticated, user } = useAuth();
  const { transactions } = useTransactions();
  const { pendingInvites } = useInviteTracking();
  const { resendInvite, isInviting } = useInviteActions();
  const [selectedRange, setSelectedRange] = useState<Timeframe>('24H');

  // Fetch balance history from API
  const { data: balanceHistory, isLoading: historyLoading } = useBalanceHistory(selectedRange);

  // Transform API data for chart
  const chartData = balanceHistory?.data_points.map((point) => ({
    time: formatChartTime(point.timestamp, selectedRange),
    value: point.balance_bites,
  })) || [];

  const handleResendInvite = async (phoneNumber: string, contactName: string) => {
    await resendInvite({ phoneNumber, contactName });
  };
  
  const currentBalance = user?.balance || 0;
  const dollars = bitesToDollars(currentBalance);

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen bg-gradient-glow pb-8">
      <Header />
      
      <main className="container max-w-md mx-auto px-4 pt-16">
        <div className="flex items-center gap-4 mb-6">
          <BackButton to="/dashboard" label="" className="rounded-full p-2" />
          <h1 className="text-2xl font-bold text-foreground">Bites History</h1>
        </div>

        {/* Chart Section */}
        <div className="bg-card border border-border rounded-xl p-4 mb-6 animate-slide-up">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-xs text-muted-foreground">Total Balance</p>
              <p className="text-2xl font-bold text-foreground">{currentBalance.toLocaleString()} Bites</p>
              <p className="text-xs text-muted-foreground">≈ ${dollars} XRP</p>
            </div>
          </div>

          <div className="h-48 mb-4">
            {historyLoading ? (
              <div className="flex items-center justify-center h-full">
                <Loader2 className="w-6 h-6 animate-spin text-primary" />
              </div>
            ) : chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <XAxis
                    dataKey="time"
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={10}
                    tickLine={false}
                  />
                  <YAxis
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={10}
                    tickLine={false}
                    domain={['dataMin - 100', 'dataMax + 100']}
                  />
                  <Tooltip
                    contentStyle={{
                      background: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                    formatter={(value: number) => [`${value.toLocaleString()} Bites`, 'Balance']}
                  />
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
                No history data available
              </div>
            )}
          </div>

          <div className="flex gap-2 flex-wrap">
            {TIME_RANGES.map((range) => (
              <button
                key={range}
                onClick={() => setSelectedRange(range)}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                  selectedRange === range
                    ? 'bg-primary/20 text-primary border border-primary/50'
                    : 'bg-card text-muted-foreground hover:bg-muted'
                }`}
              >
                {range}
              </button>
            ))}
          </div>
        </div>

        {/* Pending Invites Section */}
        {pendingInvites.length > 0 && (
          <div className="mb-6 animate-slide-up">
            <div className="flex items-center gap-2 mb-3">
              <UserPlus className="w-4 h-4 text-accent" />
              <h2 className="text-sm font-semibold text-foreground">Pending Invites</h2>
              <span className="text-xs text-muted-foreground">({pendingInvites.length})</span>
            </div>
            <div className="space-y-2">
              {pendingInvites.map((invite) => (
                <div
                  key={invite.phoneNumber}
                  className="bg-card/50 border border-accent/30 rounded-xl p-4 flex items-center justify-between hover:border-accent/50 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center">
                      <Mail className="w-5 h-5 text-accent" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground">{invite.contactName}</p>
                      <p className="text-xs text-muted-foreground">{invite.phoneNumber}</p>
                      <div className="flex items-center gap-1 mt-1">
                        <Clock className="w-3 h-3 text-muted-foreground" />
                        <p className="text-xs text-muted-foreground">
                          Invited {formatDistanceToNow(new Date(invite.invitedAt), { addSuffix: true })}
                        </p>
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleResendInvite(invite.phoneNumber, invite.contactName)}
                    disabled={isInviting}
                    className="flex-shrink-0 gap-1.5 text-xs border-accent/50 hover:bg-accent/10"
                  >
                    {isInviting ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Mail className="w-3 h-3" />
                    )}
                    Resend
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Transactions List */}
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-foreground">Recent Activity</h2>
          
          {transactions.map((transaction) => (
            <div
              key={transaction.id}
              className="bg-card border border-border rounded-xl p-4 flex items-center justify-between hover:border-primary/50 transition-all animate-slide-up"
            >
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  transaction.type === 'received' 
                    ? 'bg-neon-green/20' 
                    : 'bg-primary/20'
                }`}>
                  {transaction.type === 'received' ? (
                    <ArrowDown className="w-5 h-5 text-neon-green" />
                  ) : (
                    <Send className="w-5 h-5 text-primary" />
                  )}
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">{transaction.title}</p>
                  <p className="text-xs text-muted-foreground">{transaction.date}</p>
                </div>
              </div>
              <div className="text-right">
                <p className={`text-sm font-bold ${
                  transaction.type === 'received' ? 'text-neon-green' : 'text-foreground'
                }`}>
                  {transaction.bites > 0 ? '+' : ''}{transaction.bites} Bites
                </p>
                <p className="text-xs text-muted-foreground">
                  {transaction.xrp > 0 ? '+' : ''}{transaction.xrp} XRP
                </p>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

export default Transactions;
