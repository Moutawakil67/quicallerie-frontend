import { Loader2 } from 'lucide-react';

const VARIANTS = {
  cta: 'min-h-[52px] bg-brand-accent hover:bg-brand-accent-hover text-white border-[1.5px] border-brand-primary shadow-tactile',
  primary: 'min-h-[48px] bg-brand-primary hover:bg-brand-secondary text-white border-[1.5px] border-brand-primary',
  secondary: 'min-h-[48px] bg-white hover:bg-surface-container-low text-brand-primary border-[1.5px] border-brand-primary',
  danger: 'min-h-[48px] bg-btp-danger hover:bg-btp-danger-dark text-white border-[1.5px] border-btp-danger-dark',
  ghost: 'min-h-[44px] bg-transparent hover:bg-surface-container text-brand-primary border border-transparent',
};

export function Button({
  children,
  variant = 'primary',
  type = 'button',
  loading = false,
  disabled = false,
  className = '',
  ...props
}) {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-bold transition active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant] || VARIANTS.primary} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}
