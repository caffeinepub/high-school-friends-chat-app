import { useEffect, useRef } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useGetConversation, useGetRelationshipStatus } from '../../hooks/useQueries';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { Principal } from '@dfinity/principal';
import { Loader2, AlertCircle, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ConversationThreadProps {
  conversationPartner: Principal;
}

export default function ConversationThread({ conversationPartner }: ConversationThreadProps) {
  const { identity } = useInternetIdentity();
  const { data, isLoading, error, refetch } = useGetConversation(conversationPartner);
  const { data: relationshipStatus } = useGetRelationshipStatus(conversationPartner);
  const scrollRef = useRef<HTMLDivElement>(null);

  const currentUserId = identity?.getPrincipal().toString();
  const messages = data?.messages || [];

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 flex items-center justify-center p-4">
        <Card className="p-6 text-center max-w-md">
          <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
          <h3 className="font-semibold mb-2">Failed to load messages</h3>
          <p className="text-sm text-muted-foreground mb-4">{error.message}</p>
          <Button onClick={() => refetch()} variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Retry
          </Button>
        </Card>
      </div>
    );
  }

  if (relationshipStatus === 'blocked') {
    return (
      <div className="flex-1 flex items-center justify-center p-4">
        <Card className="p-6 text-center max-w-md border-destructive/50">
          <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
          <h3 className="font-semibold mb-2">Conversation Blocked</h3>
          <p className="text-sm text-muted-foreground">
            You cannot view or send messages with this user because they are blocked.
          </p>
        </Card>
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-4">
        <Card className="p-6 text-center max-w-md">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl">💬</span>
          </div>
          <h3 className="font-semibold mb-2">Start the conversation</h3>
          <p className="text-sm text-muted-foreground">
            Send a message to begin chatting with your friend
          </p>
        </Card>
      </div>
    );
  }

  return (
    <ScrollArea className="flex-1 p-4" ref={scrollRef}>
      <div className="space-y-4 max-w-3xl mx-auto">
        {messages.map((message, index) => {
          const isOwnMessage = message.sender.toString() === currentUserId;
          const showTimestamp = index === 0 || 
            (index > 0 && Number(message.timestamp) - Number(messages[index - 1].timestamp) > 300000);

          return (
            <div key={index}>
              {showTimestamp && (
                <div className="text-center text-xs text-muted-foreground my-4">
                  {new Date(Number(message.timestamp) / 1000000).toLocaleString()}
                </div>
              )}
              <div className={cn('flex', isOwnMessage ? 'justify-end' : 'justify-start')}>
                <div
                  className={cn(
                    'max-w-[70%] rounded-2xl px-4 py-2 break-words',
                    isOwnMessage
                      ? 'bg-primary text-primary-foreground rounded-br-sm'
                      : 'bg-card border rounded-bl-sm'
                  )}
                >
                  <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </ScrollArea>
  );
}

