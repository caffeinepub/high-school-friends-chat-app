import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useSendFriendRequest } from '../../hooks/useQueries';
import { Principal } from '@dfinity/principal';
import { UserPlus } from 'lucide-react';
import { toast } from 'sonner';

export default function AddFriendCard() {
  const [principalId, setPrincipalId] = useState('');
  const { mutate: sendRequest, isPending } = useSendFriendRequest();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!principalId.trim()) {
      toast.error('Please enter a Principal ID');
      return;
    }

    try {
      const principal = Principal.fromText(principalId.trim());
      sendRequest(principal, {
        onSuccess: () => {
          toast.success('Friend request sent!');
          setPrincipalId('');
        },
        onError: (error) => {
          toast.error(`Failed to send request: ${error.message}`);
        },
      });
    } catch (error) {
      toast.error('Invalid Principal ID format');
    }
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <UserPlus className="h-5 w-5" />
          Add a Friend
        </CardTitle>
        <CardDescription>
          Enter your friend's Principal ID to send a friend request
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="principalId">Friend's Principal ID</Label>
            <Input
              id="principalId"
              value={principalId}
              onChange={(e) => setPrincipalId(e.target.value)}
              placeholder="xxxxx-xxxxx-xxxxx-xxxxx-xxx"
              disabled={isPending}
            />
            <p className="text-xs text-muted-foreground">
              Ask your friend to share their Principal ID from their profile
            </p>
          </div>
          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending ? (
              <>
                <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-background border-t-transparent" />
                Sending...
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4 mr-2" />
                Send Friend Request
              </>
            )}
          </Button>
        </form>
        
        <div className="mt-6 p-4 bg-muted/50 rounded-lg">
          <h4 className="text-sm font-semibold mb-2">💡 How to add friends:</h4>
          <ol className="text-xs text-muted-foreground space-y-1 list-decimal list-inside">
            <li>Ask your friend for their Principal ID</li>
            <li>Paste it in the field above</li>
            <li>Send the request and wait for them to accept</li>
          </ol>
        </div>
      </CardContent>
    </Card>
  );
}

