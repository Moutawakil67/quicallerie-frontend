import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award } from 'lucide-react';
import { useAuth } from '../../../auth/useAuth';
import { ROLES } from '../../../config/constants';
import { getTop10Clients } from '../api';
import { normalizeError } from '../../../lib/api/errors';
import { Button } from '../../../components/ui/Button';
import { Badge } from '../../../components/ui/Badge';
import { MoneyText } from '../../../components/shared/MoneyText';
import { DataState } from '../../../components/shared/DataState';

export function TopClientsPage() {
  const { user, activeAgenceId, activeAgence } = useAuth();
  const isAdmin = user?.role === ROLES.ADMIN;
  const [national, setNational] = useState(isAdmin);

  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setClients(await getTop10Clients(isAdmin && national ? null : activeAgenceId));
    } catch (err) {
      setError(normalizeError(err).message);
    } finally {
      setLoading(false);
    }
  }, [isAdmin, national, activeAgenceId]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-brand-primary">
            <Award className="h-6 w-6 text-brand-accent" />
            <span>Top 10 Clients Fidélité</span>
          </h1>
          <p className="text-sm text-slate-600">
            Classement fidélité calculé par le serveur (12 derniers mois) •{' '}
            <strong>{isAdmin && national ? 'National (Toutes agences)' : activeAgence?.nom}</strong>
          </p>
        </div>

        {isAdmin && (
          <Button
            variant="secondary"
            onClick={() => setNational((v) => !v)}
            className="min-h-[44px]"
          >
            {national ? 'Filtrer agence active' : 'Vue nationale'}
          </Button>
        )}
      </div>

      <DataState
        loading={loading}
        error={error}
        empty={clients.length === 0}
        onRetry={load}
        emptyTitle="Aucun client classé"
      >
        <div className="space-y-2.5">
          {clients.map((c, index) => (
            <Link
              key={c.id}
              to={`/clients/${c.id}`}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-[1.5px] border-slate-300 bg-white p-4 hover:border-brand-primary"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-primary text-sm font-extrabold text-white">
                  #{index + 1}
                </span>
                <div>
                  <p className="text-base font-extrabold text-brand-primary">{c.nom}</p>
                  <p className="text-xs text-slate-600">
                    A: {c.critereA} • B: {c.critereB} • C: {c.critereC} ({c.frequence}{' '}
                    {c.frequence > 1 ? 'ventes' : 'vente'})
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <MoneyText amount={c.montantTotal} />
                <Badge tone="success">{c.score} / 100</Badge>
              </div>
            </Link>
          ))}
        </div>
      </DataState>
    </div>
  );
}
