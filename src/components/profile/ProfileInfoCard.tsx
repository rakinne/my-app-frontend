import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { User } from '@/lib/types';
import { formatBites } from '@/lib/format';

interface ProfileInfoCardProps {
  user: User;
}

export const ProfileInfoCard = ({ user }: ProfileInfoCardProps) => {
  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur">
      <CardHeader>
        <CardTitle className="text-lg">Account Information</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <p className="text-sm text-muted-foreground">Phone Number</p>
          <p className="text-base font-medium">{user.phoneNumber}</p>
        </div>
        <div>
          <p className="text-sm text-muted-foreground">Account Balance</p>
          <p className="text-2xl font-bold text-primary">{formatBites(user.balance)}</p>
        </div>
        <div>
          <p className="text-sm text-muted-foreground">Account Type</p>
          <p className="text-base font-medium capitalize">{user.role}</p>
        </div>
      </CardContent>
    </Card>
  );
};
