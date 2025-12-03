import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Mail } from 'lucide-react';

interface UnregisteredWarningDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  recipientPhone: string;
  onInvite: () => void;
}

export const UnregisteredWarningDialog = ({
  open,
  onOpenChange,
  recipientPhone,
  onInvite,
}: UnregisteredWarningDialogProps) => {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Contact Not Registered</AlertDialogTitle>
          <AlertDialogDescription className="space-y-3">
            <p>
              <strong>{recipientPhone}</strong> doesn't have a LoveBites account yet.
            </p>
            <p>
              You can only send Bites to registered users. Would you like to invite them to join LoveBites?
            </p>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={onInvite} className="gap-2">
            <Mail className="w-4 h-4" />
            Send Invite
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
