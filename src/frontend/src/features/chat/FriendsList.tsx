import { ScrollArea } from '@/components/ui/scroll-area';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { useGetCallerFriends } from '../../hooks/useQueries';
import { Principal } from '@dfinity/principal';
import { Loader2 } from 'lucide-react';

interface FriendsListProps {
  onSelectFriend: (friend: { id: Principal; name: string }) => void;
  selectedFriendId?: Principal;
}

export default function FriendsList({ onSelectFriend, selectedFriendId }: FriendsListProps) {
  const { data: friends, isLoading, error, refetch } = useGetCallerFriends();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <Card className="p-4 text-center">
        <p className="text-sm text-destructive mb-2">Failed to load friends</p>
        <Button size="sm" variant="outline" onClick={() => refetch()}>
          Retry
        </Button>
      </Card>
    );
  }

  if (!friends || friends.length === 0) {
    return (
      <Card className="p-6 text-center h-full flex flex-col items-center justify-center">
        <img
          src="/assets/generated/chat-mascot.dim_512x512.png"
          alt="No friends yet"
          className="w-24 h-24 mx-auto mb-4 opacity-60"
        />
        <h3 className="font-semibold mb-2">No friends yet</h3>
        <p className="text-sm text-muted-foreground">
          Add friends to start chatting!
        </p>
      </Card>
    );
  }

  return (
    <ScrollArea className="h-full">
      <div className="space-y-2 pr-4">
        {friends.map((friend) => {
          const initials = friend.displayName
            .split(' ')
            .map((n) => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
          
          const isSelected = selectedFriendId?.toString() === friend.userId.toString();

          return (
            <Button
              key={friend.userId.toString()}
              variant={isSelected ? 'secondary' : 'ghost'}
              className="w-full justify-start h-auto p-3"
              onClick={() => onSelectFriend({ id: friend.userId, name: friend.displayName })}
            >
              <Avatar className="h-10 w-10 mr-3">
                <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="text-left flex-1 min-w-0">
                <p className="font-medium truncate">{friend.displayName}</p>
                <p className="text-xs text-muted-foreground truncate">
                  {friend.userId.toString().slice(0, 16)}...
                </p>
              </div>
            </Button>
          );
        })}
      </div>
    </ScrollArea>
  );
}

