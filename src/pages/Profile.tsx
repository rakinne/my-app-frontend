import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { BackButton } from '@/components/ui/back-button';
import { Button } from '@/components/ui/button';
import { ProfileInfoCard } from '@/components/profile/ProfileInfoCard';
import { ProfileQRCode } from '@/components/profile/ProfileQRCode';
import { LogOut } from 'lucide-react';

const Profile = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (!user) {
    navigate('/');
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-2xl mx-auto px-4 py-8 space-y-6">
        <BackButton />
        
        <div className="space-y-2">
          <h1 className="text-3xl font-bold">Profile</h1>
          <p className="text-muted-foreground">Manage your account information</p>
        </div>

        <ProfileInfoCard user={user} />

        <ProfileQRCode user={user} />

        <Button
          variant="cyber"
          className="w-full"
          onClick={handleLogout}
        >
          <LogOut className="w-4 h-4 mr-2" />
          Logout
        </Button>
      </div>
    </div>
  );
};

export default Profile;
