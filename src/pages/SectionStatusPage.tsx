import type { LucideIcon } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

interface SectionStatusPageProps {
  title: string;
  phaseLabel: string;
  description: string;
  plannedItems: string[];
  icon: LucideIcon;
}

export function SectionStatusPage({
  title,
  phaseLabel,
  description,
  plannedItems,
  icon: Icon,
}: SectionStatusPageProps) {
  return (
    <Card padding="lg" className="max-w-2xl">
      <div className="flex items-start justify-between gap-4">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#16A34A]/10 text-[#16A34A]">
          <Icon className="h-5 w-5" />
        </div>
        <Badge variant="navy">{phaseLabel}</Badge>
      </div>

      <h2 className="mt-4 text-xl font-bold text-[#0F172A]">{title}</h2>
      <p className="mt-1.5 text-sm leading-relaxed text-[#64748B]">{description}</p>

      <div className="mt-5 border-t border-slate-100 pt-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
          Database schema ready — UI scheduled next
        </p>
        <ul className="mt-2.5 space-y-1.5 text-sm text-[#0F172A]">
          {plannedItems.map((item) => (
            <li key={item} className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#16A34A]" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}
