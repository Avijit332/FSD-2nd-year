import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary:
    'bg-[#167C72] text-white border border-[#167C72] hover:bg-[#12675F] hover:border-[#12675F] shadow-[0_1px_2px_rgba(18,63,59,0.12)]',
  accent:
    'bg-[#123F3B] text-white border border-[#123F3B] hover:bg-[#0E322F] hover:border-[#0E322F] shadow-[0_1px_2px_rgba(18,63,59,0.12)]',
  secondary:
    'bg-white text-[#1F302E] border border-[#DCE7E3] hover:bg-[#F2F7F5] hover:border-[#C4D6D0]',
  subtle:
    'bg-[#E8F2EF] text-[#123F3B] border border-[#D1E3DD] hover:bg-[#DBEBE6]',
  danger:
    'bg-rose-700 text-white border border-rose-700 hover:bg-rose-800 hover:border-rose-800',
  ghost:
    'bg-transparent text-[#4F615D] border border-transparent hover:bg-[#E8F2EF] hover:text-[#123F3B]',
};

const SIZES = {
  sm: 'px-3 py-1.5 text-xs gap-1.5 rounded-lg',
  md: 'px-4 py-2 text-sm gap-2 rounded-lg',
  lg: 'px-5 py-2.5 text-sm gap-2 rounded-lg',
};

export default function Button({
  children,
  type = 'button',
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center font-medium whitespace-nowrap transition-colors duration-150 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed ${
        VARIANTS[variant] || VARIANTS.primary
      } ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />}
      {children}
    </button>
  );
}
