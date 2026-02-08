import { ScrollArea } from '@/components/ui/scroll-area';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useGetPendingFriendRequests, useRespondToFriendRequest } from '../../hooks/useQueries';
import { Check, X, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function FriendRequestsPanel() {
  const { data: requests, isLoading, error, refetch } = useGetPendingFriendRequests();
  const { mutate: respondToRequest, isPending } = useRespondToFriendRequest();

  const handleRespond = (from: any, accept: boolean) => {
    respondToRequest(
      { from, accept },
      {
        onSuccess: () => {
          toast.success(accept ? 'Friend request accepted!' : 'Friend request declined');
        },
        onError: (error) => {
          toast.error(`Failed: ${error.message}`);
        },
      }
    );
  };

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
        <p className="text-sm text-destructive mb-2">Failed to load requests</p>
        <Button size="sm" variant="outline" onClick={() => refetch()}>
          Retry
        </Button>
      </Card>
    );
  }

  if (!requests || requests.length === 0) {
    return (
      <Card className="p-6 text-center h-full flex flex-col items-center justify-center">
        <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
          <Check className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 className="font-semibold mb-2">All caught up!</h3>
        <p className="text-sm text-muted-foreground">
          No pending friend requests
        </p>
      </Card>
    );
  }

  return (
    <ScrollArea className="h-full">
      <div className="space-y-3 pr-4">
        {requests.map((request) => (
          <Card key={request.from.toString()}>
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <CardTitle className="text-sm">Friend Request</CardTitle>
                  <CardDescription className="text-xs truncate mt-1">
                    From: {request.from.toString().slice(0, 20)}...
                  </CardDescription>
                </div>
                <Badge variant="secondary" className="ml-2">Pending</Badge>
              </div>
            </CardHeader>
            <Separator />
            <CardContent className="pt-3">
              <div className="flex gap-2">
                <Button
                  size="sm"
                  className="flex-1"
                  onClick={() => handleRespond(request.from, true)}
                  disabled={isPending}
                >
                  <Check className="h-4 w-4 mr-1" />
                  Accept
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1"
                  onClick={() => handleRespond(request.from, false)}
                  disabled={isPending}
                >
                  <X className="h-4 w-4 mr-1" />
                  Decline
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </ScrollArea>
  );
}

