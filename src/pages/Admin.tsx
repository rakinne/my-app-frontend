import { Navigate } from 'react-router-dom';
import { Header } from '@/components/layout/Header';
import { useAuth } from '@/contexts/AuthContext';
import { useTransactions } from '@/contexts/TransactionsContext';
import { useInviteTracking } from '@/hooks/useInviteTracking';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Send, TrendingUp, AlertCircle, DollarSign, MessageSquare } from 'lucide-react';
import { bitesToXRP } from '@/lib/format';

const Admin = () => {
  const { isAuthenticated, user } = useAuth();
  const { transactions } = useTransactions();
  const { pendingInvites } = useInviteTracking();

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  if (user?.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  // Calculate metrics from mock data
  const totalTransactions = transactions.length;
  const successfulTransactions = transactions.filter(t => t.type === 'sent' || t.type === 'received');
  const failedTransactions = 0; // Mock: no failed transactions in current data
  const totalBites = transactions.reduce((sum, t) => sum + Math.abs(t.bites), 0);
  const totalXRP = transactions.reduce((sum, t) => sum + Math.abs(t.xrp), 0);
  const totalDollars = totalBites / 100;
  const failureRate = totalTransactions > 0 ? ((failedTransactions / totalTransactions) * 100).toFixed(2) : '0.00';
  
  // Mock total users (in real app, this would come from backend)
  const totalUsers = 127;
  
  const outstandingInvites = pendingInvites.length;
  const totalInvitesSent = pendingInvites.length + 45; // Mock: some accepted invites

  const metrics = [
    {
      title: 'Total Users',
      value: totalUsers.toLocaleString(),
      description: 'Registered on platform',
      icon: Users,
      trend: '+12% from last month',
    },
    {
      title: 'Total Transactions',
      value: totalTransactions.toLocaleString(),
      description: 'Successfully processed',
      icon: TrendingUp,
      trend: `${successfulTransactions.length} successful`,
    },
    {
      title: 'Transaction Volume',
      value: `$${totalDollars.toFixed(2)}`,
      description: `${totalBites.toLocaleString()} Bites • ${totalXRP.toFixed(4)} XRP`,
      icon: DollarSign,
      trend: 'Total value processed',
    },
    {
      title: 'Invites Sent',
      value: totalInvitesSent.toLocaleString(),
      description: `${outstandingInvites} pending acceptance`,
      icon: MessageSquare,
      trend: `${((outstandingInvites / totalInvitesSent) * 100).toFixed(1)}% pending`,
    },
    {
      title: 'Outstanding Invites',
      value: outstandingInvites.toLocaleString(),
      description: 'Awaiting new users',
      icon: Send,
      trend: 'Unaccepted invitations',
    },
    {
      title: 'Failure Rate',
      value: `${failureRate}%`,
      description: `${failedTransactions} failed transactions`,
      icon: AlertCircle,
      trend: failureRate === '0.00' ? 'Excellent' : 'Needs attention',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-glow pb-8">
      <Header />
      
      <main className="container max-w-6xl mx-auto px-4 pt-20">
        <div className="space-y-6">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
            <p className="text-muted-foreground">
              Platform metrics and insights
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {metrics.map((metric) => {
              const Icon = metric.icon;
              return (
                <Card key={metric.title} className="hover-scale">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                      {metric.title}
                    </CardTitle>
                    <Icon className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-primary">{metric.value}</div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {metric.description}
                    </p>
                    <p className="text-xs text-accent mt-2">
                      {metric.trend}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Latest transactions on the platform</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {transactions.slice(0, 5).map((transaction) => (
                  <div
                    key={transaction.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-secondary/50"
                  >
                    <div className="flex-1">
                      <p className="text-sm font-medium">{transaction.title}</p>
                      <p className="text-xs text-muted-foreground">{transaction.date}</p>
                    </div>
                    <div className="text-right">
                      <p className={`text-sm font-bold ${
                        transaction.type === 'received' ? 'text-neon-green' : 'text-primary'
                      }`}>
                        {transaction.type === 'received' ? '+' : '-'}{Math.abs(transaction.bites)} Bites
                      </p>
                      <p className="text-xs text-muted-foreground">
                        ${(Math.abs(transaction.bites) / 100).toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default Admin;
