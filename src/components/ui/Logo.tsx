import { TrendingUp } from 'lucide-react';

interface LogoProps {
  showTagline?: boolean;
  size?: 'sm' | 'md' | 'lg';
  inverted?: boolean;
}

export function Logo({
  showTagline = false,
  size = 'md',
  inverted = false,
}: LogoProps) {
  const iconBox =
    size === 'sm' ? 'h-8 w-8 rounded-lg' : size === 'lg' ? 'h-11 w-11 rounded-xl' : 'h-9 w-9 rounded-xl';
  const iconSize = size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-6 w-6' : 'h-5 w-5';
  const titleSize =
    size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-lg';

  return (
    <div className="inline-flex items-center gap-2.5">
      <div
        className={`${iconBox} flex items-center justify-center bg-[#16A34A] text-white shadow-sm`}
      >
        <TrendingUp className={iconSize} strokeWidth={2.5} />
      </div>
      <div className="flex flex-col leading-tight">
        <span
          className={`${titleSize} font-bold tracking-tight ${
            inverted ? 'text-white' : 'text-[#0F172A]'
          }`}
        >
          MONEY <span className="text-[#16A34A]">RIDE</span>
        </span>
        {showTagline && (
          <span
            className={`text-xs font-medium ${
              inverted ? 'text-slate-300' : 'text-[#64748B]'
            }`}
          >
            Your Money. Your Journey. Your Control.
          </span>
        )}
      </div>
    </div>
  );
}
