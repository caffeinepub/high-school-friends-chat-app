import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { MessageCircle } from 'lucide-react';

export default function LoginScreen() {
  const { login, isLoggingIn } = useInternetIdentity();

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-xl border-2">
        <CardHeader className="text-center space-y-4">
          <div className="flex justify-center">
            <img
              src="/assets/generated/chat-mascot.dim_512x512.png"
              alt="Chat Mascot"
              className="w-32 h-32 object-contain"
            />
          </div>
          <div className="space-y-2">
            <CardTitle className="text-3xl font-bold flex items-center justify-center gap-2">
              <MessageCircle className="w-8 h-8 text-primary" />
              FriendChat
            </CardTitle>
            <CardDescription className="text-base">
              Connect with your friends in a safe space
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button
            onClick={login}
            disabled={isLoggingIn}
            className="w-full h-12 text-lg font-semibold"
            size="lg"
          >
            {isLoggingIn ? (
              <>
                <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-background border-t-transparent" />
                Signing in...
              </>
            ) : (
              'Sign in to start chatting'
            )}
          </Button>
          <p className="text-xs text-center text-muted-foreground">
            By signing in, you agree to use this app responsibly and respectfully
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

