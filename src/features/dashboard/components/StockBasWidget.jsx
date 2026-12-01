import { Link } from 'react-router-dom';
import { StockBadge } from '../../../components/shared/StockBadge';

export function StockBasWidget({ alertes }) {
  return (
    <div className="rounded-xl border-[1.5px] border-slate-300 bg-white p-4 shadow-card space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-extrabold text-brand-primary">
          Alertes Stock Bas &amp; Ruptures
        </h2>
        <Link to="/stock/alertes" className="text-xs font-bold text-btp-info hover:underline">
          Voir tout
        </Link>
      </div>

      {alertes.length === 0 ? (
        <p className="text-sm font-semibold text-btp-success-dark">
          Aucune alerte sur ce dépôt.
        </p>
      ) : (
        <div className="space-y-2">
          {alertes.map((a) => (
            <div
              key={a.id}
              className="flex items-center justify-between gap-2 rounded-lg bg-surface-container-low px-3 py-2"
            >
              <span className="truncate text-sm font-semibold text-brand-primary">
                {a.nom}
              </span>
              <StockBadge
                quantity={a.stockLocal}
                minimum={a.stockMinimum}
                unite={a.unite}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
