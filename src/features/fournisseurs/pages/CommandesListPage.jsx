import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, PackageCheck, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../../auth/useAuth';
import { COMMANDE_STATUTS } from '../../../config/constants';
import { listCommandes } from '../api';
import { formatDate } from '../../../lib/format';
import { normalizeError } from '../../../lib/api/errors';
import { Button } from '../../../components/ui/Button';
import { Badge } from '../../../components/ui/Badge';
import { MoneyText } from '../../../components/shared/MoneyText';
import { DataState } from '../../../components/shared/DataState';

export function CommandesListPage() {
  const { activeAgenceId } = useAuth();
  const [commandes, setCommandes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setCommandes(await listCommandes(activeAgenceId));
    } catch (err) {
      setError(normalizeError(err).message);
    } finally {
      setLoading(false);
    }
  }, [activeAgenceId]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link to="/fournisseurs">
            <Button variant="secondary" className="min-h-[44px]">
              <ArrowLeft className="h-4 w-4" />
              <span>Fournisseurs</span>
            </Button>
          </Link>
          <h1 className="text-2xl font-extrabold text-brand-primary">
            Commandes Fournisseurs
          </h1>
        </div>
        <Link to="/fournisseurs/commandes/nouvelle">
          <Button variant="cta">
            <Plus className="h-5 w-5" />
            <span>Bon de commande</span>
          </Button>
        </Link>
      </div>

      <DataState
        loading={loading}
        error={error}
        empty={commandes.length === 0}
        onRetry={load}
        emptyTitle="Aucune commande fournisseur"
      >
        <div className="space-y-3">
          {commandes.map((c) => {
            const st = COMMANDE_STATUTS[c.statut] || {
              label: c.statut,
              tone: 'neutral',
            };
            return (
              <div
                key={c.id}
                className="rounded-xl border-[1.5px] border-slate-300 bg-white p-4 shadow-card space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-extrabold">{c.numero}</span>
                      <Badge tone={st.tone}>{st.label}</Badge>
                    </div>
                    <p className="mt-1 text-base font-bold text-brand-primary">
                      {c.fournisseurNom}
                    </p>
                    <p className="text-xs text-slate-600">
                      Créée le {formatDate(c.createdAt)} • {c.lignes.length} ligne(s)
                    </p>
                  </div>
                  <MoneyText amount={c.total} className="text-lg" />
                </div>

                {c.statut !== 'totalement_livree' && (
                  <Link to={`/fournisseurs/commandes/${c.id}/reception`}>
                    <Button variant="primary">
                      <PackageCheck className="h-4 w-4" />
                      <span>Réceptionner quai</span>
                    </Button>
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      </DataState>
    </div>
  );
}
