import type { ReactNode } from 'react';

type BadgeVariant = 'income' | 'expense' | 'transfer' | 'neutral' | 'navy';

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  income: 'bg-[#16A34A]/10 text-[#15803D] border-[#16A34A]/20',
  expense: 'bg-[#EF4444]/10 text-[#DC2626] border-[#EF4444]/20',
  transfer: 'bg-[#2563EB]/10 text-[#1D4ED8] border-[#2563EB]/20',
  neutral: 'bg-slate-100 text-[#64748B] border-slate-200',
  navy: 'bg-[#0F172A] text-white border-[#0F172A]',
};

export function Badge({
  variant = 'neutral',
  children,
  className = '',
}: {
  variant?: BadgeVariant;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
