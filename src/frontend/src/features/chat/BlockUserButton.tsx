import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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
import { useBlockUser, useUnblockUser, useGetCallerBlockedUsers } from '../../hooks/useQueries';
import { Principal } from '@dfinity/principal';
import { MoreVertical, Ban, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

interface BlockUserButtonProps {
  userId: Principal;
}

export default function BlockUserButton({ userId }: BlockUserButtonProps) {
  const [showBlockDialog, setShowBlockDialog] = useState(false);
  const { mutate: blockUser, isPending: isBlocking } = useBlockUser();
  const { mutate: unblockUser, isPending: isUnblocking } = useUnblockUser();
  const { data: blockedUsers } = useGetCallerBlockedUsers();

  const isBlocked = blockedUsers?.some((id) => id.toString() === userId.toString()) || false;

  const handleBlock = () => {
    blockUser(userId, {
      onSuccess: () => {
        toast.success('User blocked successfully');
        setShowBlockDialog(false);
      },
      onError: (error) => {
        toast.error(`Failed to block user: ${error.message}`);
      },
    });
  };

  const handleUnblock = () => {
    unblockUser(userId, {
      onSuccess: () => {
        toast.success('User unblocked successfully');
      },
      onError: (error) => {
        toast.error(`Failed to unblock user: ${error.message}`);
      },
    });
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon">
            <MoreVertical className="h-5 w-5" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {isBlocked ? (
            <DropdownMenuItem onClick={handleUnblock} disabled={isUnblocking}>
              <CheckCircle className="h-4 w-4 mr-2" />
              Unblock User
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem
              onClick={() => setShowBlockDialog(true)}
              className="text-destructive focus:text-destructive"
            >
              <Ban className="h-4 w-4 mr-2" />
              Block User
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={showBlockDialog} onOpenChange={setShowBlockDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Block this user?</AlertDialogTitle>
            <AlertDialogDescription>
              Blocking this user will:
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li>Remove them from your friends list</li>
                <li>Prevent them from sending you messages</li>
                <li>Prevent you from sending them messages</li>
              </ul>
              <p className="mt-3">You can unblock them later if you change your mind.</p>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleBlock}
              disabled={isBlocking}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isBlocking ? 'Blocking...' : 'Block User'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

