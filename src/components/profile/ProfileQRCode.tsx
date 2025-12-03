import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { QRCodeSVG } from 'qrcode.react';
import { User } from '@/lib/types';

interface ProfileQRCodeProps {
  user: User;
}

export const ProfileQRCode = ({ user }: ProfileQRCodeProps) => {
  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur">
      <CardHeader>
        <CardTitle className="text-lg">Share Your Profile</CardTitle>
        <CardDescription>
          Let others scan this code to send you LoveBites
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center space-y-4">
        <div className="p-4 bg-white rounded-lg shadow-neon">
          <QRCodeSVG
            value={user.phoneNumber}
            size={200}
            level="H"
            includeMargin={false}
          />
        </div>
        <p className="text-sm text-muted-foreground text-center">
          Scan to get {user.phoneNumber}
        </p>
      </CardContent>
    </Card>
  );
};
