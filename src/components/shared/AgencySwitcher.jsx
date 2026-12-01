import { Building2 } from 'lucide-react';
import { ROLES } from '../../config/constants';
import { useAuth } from '../../auth/useAuth';
import { readMockDb } from '../../lib/api/mockDb';

export function AgencySwitcher() {
  const { user, activeAgenceId, changeAgence } = useAuth();
  const isAdmin = user?.role === ROLES.ADMIN;
  const agences = (readMockDb().agences || []).filter((a) => a.actif);
  const current = agences.find((a) => a.id === activeAgenceId) || agences[0];

  if (!isAdmin) {
    return (
      <div className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-300 bg-surface-container-low px-2.5 text-xs font-bold text-brand-primary">
        <Building2 className="h-4 w-4 text-btp-info" />
        <span className="truncate max-w-[160px]">{current?.nom}</span>
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-1.5">
      <Building2 className="hidden h-4 w-4 text-btp-info sm:block" />
      <select
        aria-label="Agence active"
        value={activeAgenceId}
        onChange={(e) => changeAgence(e.target.value)}
        className="min-h-[36px] rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-bold text-brand-primary focus:border-btp-info focus:outline-none"
      >
        {agences.map((agence) => (
          <option key={agence.id} value={agence.id}>
            {agence.nom}
          </option>
        ))}
      </select>
    </div>
  );
}
