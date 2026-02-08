import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Shield } from 'lucide-react';

export default function SafetyNote() {
  return (
    <Alert className="border-primary/20 bg-primary/5">
      <Shield className="h-4 w-4 text-primary" />
      <AlertTitle className="text-sm font-semibold">Stay Safe Online</AlertTitle>
      <AlertDescription className="text-xs space-y-1 mt-1">
        <p>• Never share personal information like your address or phone number</p>
        <p>• Be kind and respectful to others</p>
        <p>• Block users who make you uncomfortable</p>
        <p>• Tell a trusted adult if something feels wrong</p>
      </AlertDescription>
    </Alert>
  );
}

