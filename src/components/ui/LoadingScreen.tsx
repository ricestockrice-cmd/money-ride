import { Loader2 } from 'lucide-react';
import { Logo } from './Logo';

export function LoadingScreen({ message = 'Loading your workspace...' }: { message?: string }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] px-4 text-center">
      <Logo size="lg" />
      <div className="mt-6 flex items-center gap-2.5 text-sm font-medium text-[#64748B]">
        <Loader2 className="h-4 w-4 animate-spin text-[#16A34A]" />
        <span>{message}</span>
      </div>
    </div>
  );
}
