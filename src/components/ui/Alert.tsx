import type { ReactNode } from 'react';
import { AlertCircle, CheckCircle2, Info, AlertTriangle } from 'lucide-react';

type AlertVariant = 'info' | 'success' | 'warning' | 'error';

const STYLES: Record<AlertVariant, { box: string; icon: typeof Info }> = {
  info: {
    box: 'border-blue-200 bg-blue-50 text-blue-900',
    icon: Info,
  },
  success: {
    box: 'border-green-200 bg-green-50 text-green-900',
    icon: CheckCircle2,
  },
  warning: {
    box: 'border-amber-200 bg-amber-50 text-amber-900',
    icon: AlertTriangle,
  },
  error: {
    box: 'border-red-200 bg-red-50 text-red-900',
    icon: AlertCircle,
  },
};

export function Alert({
  variant = 'info',
  title,
  children,
  className = '',
}: {
  variant?: AlertVariant;
  title?: string;
  children: ReactNode;
  className?: string;
}) {
  const { box, icon: Icon } = STYLES[variant];

  return (
    <div
      role="alert"
      className={`flex items-start gap-3 rounded-xl border p-3.5 text-sm ${box} ${className}`}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="space-y-0.5">
        {title && <p className="font-semibold">{title}</p>}
        <div className="text-xs sm:text-sm opacity-90">{children}</div>
      </div>
    </div>
  );
}
