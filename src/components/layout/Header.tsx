import { Heart, LogOut, History, Menu, Wallet, User, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const menuItems = [
  {
    icon: User,
    label: 'Profile',
    onClick: (navigate: ReturnType<typeof useNavigate>) => navigate('/profile'),
    adminOnly: false,
  },
  {
    icon: Wallet,
    label: 'Add Bites',
    onClick: (navigate: ReturnType<typeof useNavigate>) => navigate('/top-up'),
    adminOnly: false,
  },
  {
    icon: History,
    label: 'Transaction History',
    onClick: (navigate: ReturnType<typeof useNavigate>) => navigate('/transactions'),
    adminOnly: false,
  },
  {
    icon: Shield,
    label: 'Admin Dashboard',
    onClick: (navigate: ReturnType<typeof useNavigate>) => navigate('/admin'),
    adminOnly: true,
  },
  {
    icon: LogOut,
    label: 'Logout',
    onClick: (_: ReturnType<typeof useNavigate>, logout: () => void) => logout(),
    adminOnly: false,
  },
];

export const Header = () => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const visibleMenuItems = menuItems.filter(item => 
    !item.adminOnly || (item.adminOnly && user?.role === 'admin')
  );

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border">
      <div className="container max-w-md mx-auto px-4 h-16 flex items-center justify-between">
        <button 
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-2 hover-scale cursor-pointer group"
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-neon transition-shadow group-hover:shadow-neon-strong">
            <Heart className="w-5 h-5 text-primary-foreground fill-current" />
          </div>
          <span className="text-xl font-bold tracking-tight">LoveBites</span>
        </button>
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="text-muted-foreground hover:text-primary"
            >
              <Menu className="w-5 h-5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            {visibleMenuItems.map((item, index) => (
              <>
                {item.adminOnly && index > 0 && <DropdownMenuSeparator key={`sep-${item.label}`} />}
                <DropdownMenuItem
                  key={item.label}
                  onClick={() => item.onClick(navigate, logout)}
                  className="cursor-pointer"
                >
                  <item.icon className="w-4 h-4 mr-2" />
                  <span>{item.label}</span>
                </DropdownMenuItem>
              </>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
};
