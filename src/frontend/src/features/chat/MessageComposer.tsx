import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useSendMessage, useGetRelationshipStatus } from '../../hooks/useQueries';
import { Principal } from '@dfinity/principal';
import { Send } from 'lucide-react';
import { toast } from 'sonner';

interface MessageComposerProps {
  conversationPartner: Principal;
}

export default function MessageComposer({ conversationPartner }: MessageComposerProps) {
  const [message, setMessage] = useState('');
  const { mutate: sendMessage, isPending } = useSendMessage();
  const { data: relationshipStatus } = useGetRelationshipStatus(conversationPartner);

  const isBlocked = relationshipStatus === 'blocked';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!message.trim() || isBlocked) return;

    sendMessage(
      { to: conversationPartner, content: message.trim() },
      {
        onSuccess: () => {
          setMessage('');
        },
        onError: (error) => {
          toast.error(`Failed to send message: ${error.message}`);
        },
      }
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="border-t bg-card/50 backdrop-blur-sm p-4">
      <form onSubmit={handleSubmit} className="flex gap-2 max-w-3xl mx-auto">
        <Textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={isBlocked ? 'Cannot send messages to blocked users' : 'Type a message... (Enter to send, Shift+Enter for new line)'}
          disabled={isPending || isBlocked}
          className="min-h-[60px] max-h-[120px] resize-none"
        />
        <Button
          type="submit"
          size="icon"
          className="h-[60px] w-[60px] shrink-0"
          disabled={isPending || !message.trim() || isBlocked}
        >
          {isPending ? (
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-background border-t-transparent" />
          ) : (
            <Send className="h-5 w-5" />
          )}
        </Button>
      </form>
      {isBlocked && (
        <p className="text-xs text-center text-destructive mt-2 max-w-3xl mx-auto">
          You cannot send messages to this user because they are blocked
        </p>
      )}
    </div>
  );
}

