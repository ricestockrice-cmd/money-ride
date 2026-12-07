import { forwardRef, type SelectHTMLAttributes } from 'react';

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  helperText?: string;
  options: SelectOption[];
  placeholder?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, error, helperText, options, placeholder, id, className = '', ...props },
  ref,
) {
  const selectId = id ?? props.name;

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label
          htmlFor={selectId}
          className="block text-sm font-medium text-[#0F172A]"
        >
          {label}
        </label>
      )}
      <select
        ref={ref}
        id={selectId}
        className={`w-full min-h-11 rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#0F172A] transition-colors focus:outline-none focus:ring-4 ${
          error
            ? 'border-[#EF4444] focus:border-[#EF4444] focus:ring-[#EF4444]/15'
            : 'border-slate-300 focus:border-[#16A34A] focus:ring-[#16A34A]/15'
        } disabled:bg-slate-50 disabled:text-slate-500 ${className}`}
        {...props}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <p className="text-xs font-medium text-[#EF4444]">{error}</p>}
      {!error && helperText && (
        <p className="text-xs text-[#64748B]">{helperText}</p>
      )}
    </div>
  );
});
