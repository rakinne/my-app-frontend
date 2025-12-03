import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { Header } from '@/components/layout/Header';
import { Balance } from '@/components/layout/Balance';
import { BitePresetButton } from '@/components/send/BitePresetButton';
import { SendButton } from '@/components/send/SendButton';
import { RecipientInput } from '@/components/send/RecipientInput';
import { ContactList } from '@/components/send/ContactList';
import { UnregisteredWarningDialog } from '@/components/send/UnregisteredWarningDialog';
import { QRScanner } from '@/components/send/QRScanner';
import { Onboarding } from '@/components/onboarding/Onboarding';
import { useAuth } from '@/contexts/AuthContext';
import { useTransactionActions } from '@/hooks/useTransactionActions';
import { useInviteActions } from '@/hooks/useInviteActions';
import { useContactsFormatted } from '@/hooks/useContacts';
import { Slider } from '@/components/ui/slider';
import { BitePresetType } from '@/lib/constants';
import { Contact } from '@/lib/types';
import { toast } from 'sonner';

const Dashboard = () => {
  const { isAuthenticated, user, shouldShowOnboarding, completeOnboarding } = useAuth();
  const { sendBites } = useTransactionActions();
  const { sendInvite, isInviting } = useInviteActions();
  const { contacts, isLoading: contactsLoading } = useContactsFormatted();
  const [recipient, setRecipient] = useState('');
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [showContactList, setShowContactList] = useState(false);
  const [selectedBites, setSelectedBites] = useState<number>(0);
  const [selectedType, setSelectedType] = useState<BitePresetType | null>(null);
  const [showWarningDialog, setShowWarningDialog] = useState(false);
  const [unregisteredRecipient, setUnregisteredRecipient] = useState('');

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  if (shouldShowOnboarding) {
    return <Onboarding onComplete={completeOnboarding} />;
  }

  const handleContactSelect = (contact: Contact) => {
    setSelectedContact(contact);
    setRecipient(contact.phoneNumber);
    setShowContactList(false);
  };

  const handleRecipientChange = (value: string) => {
    setRecipient(value);
    setSelectedContact(null);
  };

  const handleQRScan = (phoneNumber: string) => {
    setRecipient(phoneNumber);
    setSelectedContact(null);
    setShowContactList(false);
    toast.success('Phone number added from QR code!');
  };

  const handleBiteSelect = (type: BitePresetType, bites: number) => {
    setSelectedBites(bites);
    setSelectedType(type);
  };

  const handleSliderChange = async (value: number[]) => {
    setSelectedBites(value[0]);
    setSelectedType(null);
    
    // Haptic feedback for mobile devices using Capacitor
    try {
      await Haptics.impact({ style: ImpactStyle.Light });
    } catch (error) {
      // Fallback for web browsers
      if (navigator.vibrate) {
        navigator.vibrate(1);
      }
    }
  };

  const handleSend = () => {
    if (selectedBites && selectedBites > 0 && recipient) {
      // Check if recipient is registered
      const isRegistered = selectedContact?.isRegistered ??
        contacts.find(c => c.phoneNumber === recipient)?.isRegistered ??
        false;

      if (!isRegistered) {
        setUnregisteredRecipient(recipient);
        setShowWarningDialog(true);
        return;
      }

      const recipientName = selectedContact?.name || recipient;
      sendBites(selectedBites, recipientName);
      
      // Reset form
      setSelectedBites(0);
      setSelectedType(null);
      setRecipient('');
      setSelectedContact(null);
    }
  };

  const handleInviteFromDialog = async () => {
    const contact = contacts.find(c => c.phoneNumber === unregisteredRecipient);
    const name = contact?.name || unregisteredRecipient;

    // Send invite through backend API (uses Descope to send SMS)
    const success = await sendInvite({
      phoneNumber: unregisteredRecipient,
      contactName: name,
    });

    if (success) {
      setShowWarningDialog(false);
    }
  };

  const isReadyToSend = recipient.trim().length > 0 && selectedBites > 0;
  const maxBites = Math.max(user?.balance || 0, 100); // Minimum 100 for usability

  return (
    <div className="min-h-screen bg-gradient-glow pb-8">
      <Header />
      
      <main className="container max-w-md mx-auto px-4 pt-20">
        <Balance />

        <div className="space-y-6 mt-8">
          {/* Recipient Selection */}
          <div className="space-y-3">
            <h2 className="text-sm font-medium text-muted-foreground text-center">
              Who's receiving the love?
            </h2>
            <div className="flex gap-2">
              <div className="flex-1">
                <RecipientInput
                  value={recipient}
                  onChange={handleRecipientChange}
                  onFocus={() => setShowContactList(true)}
                />
              </div>
              <QRScanner onScan={handleQRScan} />
            </div>
            {showContactList && (
              <div className="animate-slide-up">
                <ContactList
                  contacts={contacts}
                  onSelect={handleContactSelect}
                  selectedPhone={recipient}
                  isLoading={contactsLoading}
                />
              </div>
            )}
          </div>

          {/* Amount Selection */}
          {recipient && (
            <div className="space-y-6 animate-slide-up">
              <div className="space-y-4">
                <h2 className="text-sm font-medium text-muted-foreground text-center">
                  Send Love in Bites
                </h2>
                <div className="flex justify-center">
                  <BitePresetButton onSelect={handleBiteSelect} selectedType={selectedType} />
                </div>
              </div>

              <div className="space-y-4">
                <div className="text-center">
                  <p className="text-4xl font-bold text-primary mb-2 transition-all duration-200">
                    {selectedBites.toLocaleString()} Bites
                  </p>
                  <p className="text-sm text-muted-foreground transition-all duration-200">
                    ≈ ${(selectedBites / 100).toFixed(2)}
                  </p>
                </div>
                
                <div className="space-y-2 px-2">
                  <Slider
                    value={[selectedBites]}
                    onValueChange={handleSliderChange}
                    max={maxBites}
                    step={50}
                    className="cursor-pointer"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground px-1">
                    <span>0</span>
                    <span>{maxBites.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="pt-4">
                <SendButton
                  amount={selectedBites || 0}
                  onSend={handleSend}
                  disabled={!isReadyToSend}
                />
              </div>
            </div>
          )}

          <div className="pt-8 text-center space-y-2">
            <p className="text-xs text-muted-foreground">
              Powered by XRP Ledger
            </p>
            <div className="flex items-center justify-center gap-2">
              <div className="w-2 h-2 rounded-full bg-neon-green animate-pulse-glow" />
              <span className="text-xs text-muted-foreground">Network Active</span>
            </div>
          </div>
        </div>
      </main>

      <UnregisteredWarningDialog
        open={showWarningDialog}
        onOpenChange={setShowWarningDialog}
        recipientPhone={unregisteredRecipient}
        onInvite={handleInviteFromDialog}
      />
    </div>
  );
};

export default Dashboard;
