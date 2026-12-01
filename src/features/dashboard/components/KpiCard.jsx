export function KpiCard({ title, value, subtitle, tone = 'default' }) {
  const borderClass =
    tone === 'danger'
      ? 'border-btp-danger bg-btp-danger-light/30'
      : tone === 'accent'
      ? 'border-brand-accent bg-brand-accent-light/40'
      : 'border-slate-300 bg-white';

  return (
    <div className={`rounded-xl border-[1.5px] p-4 shadow-card ${borderClass}`}>
      <p className="text-xs font-bold uppercase tracking-wide text-slate-600">
        {title}
      </p>
      <p className="mt-1 tabular-nums text-2xl font-extrabold text-brand-primary">
        {value}
      </p>
      {subtitle && <p className="mt-1 text-xs text-slate-600">{subtitle}</p>}
    </div>
  );
}
