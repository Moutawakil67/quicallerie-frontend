const TONES = {
  neutral: 'bg-slate-100 text-slate-800 border-slate-300',
  success: 'bg-btp-success-light text-btp-success-dark border-btp-success-border',
  warning: 'bg-btp-warning-light text-btp-warning-dark border-amber-300',
  danger: 'bg-btp-danger-light text-btp-danger-dark border-btp-danger-border',
  info: 'bg-btp-info-light text-btp-info border-blue-300',
};

export function Badge({ children, tone = 'neutral', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-bold ${TONES[tone] || TONES.neutral} ${className}`}
    >
      {children}
    </span>
  );
}
