import { AlertCircle, CheckCircle2, Info, AlertTriangle } from 'lucide-react';

const STYLES = {
  error: {
    box: 'border-btp-danger-border bg-btp-danger-light text-btp-danger-dark',
    Icon: AlertCircle,
  },
  success: {
    box: 'border-btp-success-border bg-btp-success-light text-btp-success-dark',
    Icon: CheckCircle2,
  },
  warning: {
    box: 'border-amber-300 bg-btp-warning-light text-btp-warning-dark',
    Icon: AlertTriangle,
  },
  info: {
    box: 'border-blue-300 bg-btp-info-light text-btp-info',
    Icon: Info,
  },
};

export function Alert({ type = 'info', title, children, className = '' }) {
  const style = STYLES[type] || STYLES.info;
  const Icon = style.Icon;

  return (
    <div
      role="alert"
      className={`flex items-start gap-3 rounded-xl border-[1.5px] p-3.5 text-sm font-medium ${style.box} ${className}`}
    >
      <Icon className="mt-0.5 h-5 w-5 shrink-0" />
      <div className="min-w-0 flex-1">
        {title && <p className="font-bold">{title}</p>}
        <div>{children}</div>
      </div>
    </div>
  );
}
