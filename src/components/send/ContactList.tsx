import { User, Clock, BadgeCheck, Mail, UserPlus, Loader2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Contact as ContactType } from '@/lib/types';
import { toast } from 'sonner';
import { useInviteTracking } from '@/hooks/useInviteTracking';
import { useInviteActions } from '@/hooks/useInviteActions';
import { formatDistanceToNow } from 'date-fns';
import { Haptics, ImpactStyle } from '@capacitor/haptics';

interface ContactListProps {
  contacts: ContactType[];
  onSelect: (contact: ContactType) => void;
  selectedPhone?: string;
  isLoading?: boolean;
}

export const ContactList = ({ contacts, onSelect, selectedPhone, isLoading }: ContactListProps) => {
  const { isInvited } = useInviteTracking();
  const { sendInvite, isInviting } = useInviteActions();

  const handleInvite = async (contact: ContactType, e: React.MouseEvent) => {
    e.stopPropagation();
    
    await sendInvite({
      phoneNumber: contact.phoneNumber,
      contactName: contact.name,
    });
  };

  const handleContactClick = async (contact: ContactType) => {
    if (!contact.isRegistered) {
      toast.error('Cannot send to unregistered contact', {
        description: 'This contact needs to join LoveBites first',
        duration: 2000,
      });
      return;
    }
    
    // Haptic feedback for mobile devices
    try {
      await Haptics.impact({ style: ImpactStyle.Medium });
    } catch (error) {
      // Fallback for web browsers
      if (navigator.vibrate) {
        navigator.vibrate(10);
      }
    }
    
    onSelect(contact);
  };

  if (isLoading) {
    return (
      <div className="text-center py-8">
        <Loader2 className="w-6 h-6 animate-spin text-primary mx-auto mb-2" />
        <p className="text-sm text-muted-foreground">Loading contacts...</p>
      </div>
    );
  }

  if (contacts.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-sm text-muted-foreground">No recent contacts</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 px-2 mb-3">
        <Clock className="w-4 h-4 text-muted-foreground" />
        <h3 className="text-xs font-medium text-muted-foreground">Recent Contacts</h3>
      </div>
      <div className="space-y-2">
        {contacts.map((contact) => {
          const invitedDate = isInvited(contact.phoneNumber);
          const isDisabled = !contact.isRegistered;
          
          return (
            <Card
              key={contact.id}
              onClick={() => handleContactClick(contact)}
              className={`p-3 flex items-center gap-3 transition-all ${
                isDisabled
                  ? 'opacity-50 cursor-not-allowed bg-muted/20'
                  : 'cursor-pointer hover:scale-102 hover:border-primary'
              } ${
                selectedPhone === contact.phoneNumber && !isDisabled
                  ? 'border-primary shadow-neon bg-primary/5'
                  : 'border-border hover:bg-card/80'
              }`}
            >
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center flex-shrink-0">
              {contact.avatar ? (
                <img src={contact.avatar} alt={contact.name} className="w-full h-full rounded-full" />
              ) : (
                <User className="w-5 h-5 text-primary" />
              )}
            </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="text-sm font-semibold text-foreground truncate">{contact.name}</p>
                  {contact.isRegistered && (
                    <BadgeCheck className="w-4 h-4 text-primary flex-shrink-0" />
                  )}
                </div>
                <p className="text-xs text-muted-foreground">{contact.phoneNumber}</p>
                {!contact.isRegistered && (
                  <div className="flex items-center gap-2 mt-1">
                    {invitedDate ? (
                      <div className="flex items-center gap-1.5 text-xs text-accent/80">
                        <UserPlus className="w-3 h-3" />
                        <span>Invited {formatDistanceToNow(invitedDate, { addSuffix: true })}</span>
                      </div>
                    ) : (
                      <p className="text-xs text-muted-foreground/70 italic">Not on LoveBites</p>
                    )}
                  </div>
                )}
              </div>
              {!contact.isRegistered && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={(e) => handleInvite(contact, e)}
                  disabled={isInviting}
                  className="flex-shrink-0 gap-1.5 text-xs"
                >
                  {isInviting ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <Mail className="w-3 h-3" />
                  )}
                  {invitedDate ? 'Resend' : 'Invite'}
                </Button>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
};
