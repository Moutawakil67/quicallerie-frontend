import { formatFCFA } from '../../lib/format';

export function MoneyText({ amount, danger = false, className = '' }) {
  return (
    <span
      className={`tabular-nums font-bold ${
        danger ? 'text-btp-danger' : 'text-brand-primary'
      } ${className}`}
    >
      {formatFCFA(amount)}
    </span>
  );
}
