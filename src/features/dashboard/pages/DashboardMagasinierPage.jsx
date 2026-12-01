import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeftRight, Plus } from 'lucide-react';
import { useAuth } from '../../../auth/useAuth';
import { getDashboardData } from '../api';
import { formatDateTime } from '../../../lib/format';
import { normalizeError } from '../../../lib/api/errors';
import { Button } from '../../../components/ui/Button';
import { Badge } from '../../../components/ui/Badge';
import { DataState } from '../../../components/shared/DataState';
import { KpiCard } from '../components/KpiCard';
import { StockBasWidget } from '../components/StockBasWidget';

export function DashboardMagasinierPage() {
  const { user, activeAgenceId, activeAgence } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setData(
        await getDashboardData({
          role: user?.role,
          agenceId: activeAgenceId,
        })
      );
    } catch (err) {
      setError(normalizeError(err).message);
    } finally {
      setLoading(false);
    }
  }, [user?.role, activeAgenceId]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-brand-primary">
            Tableau de Bord Magasinier
          </h1>
          <p className="text-sm text-slate-600">{activeAgence?.nom}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link to="/stock/mouvements">
            <Button variant="cta">
              <ArrowLeftRight className="h-5 w-5" />
              <span>Mouvement stock</span>
            </Button>
          </Link>
          <Link to="/produits/nouveau">
            <Button variant="secondary" className="min-h-[52px]">
              <Plus className="h-4 w-4" />
              <span>Nouveau produit</span>
            </Button>
          </Link>
        </div>
      </div>

      <DataState loading={loading} error={error} empty={!data} onRetry={load}>
        {data && (
          <div className="space-y-5">
            <div className="grid gap-3 sm:grid-cols-3">
              <KpiCard
                title="Références actives"
                value={data.produitsActifs}
              />
              <KpiCard
                title="Commandes en cours"
                value={data.commandesEnCours}
              />
              <KpiCard
                title="Alertes stock & ruptures"
                value={data.alertesStock.length}
                tone={data.alertesStock.length > 0 ? 'danger' : 'default'}
              />
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <StockBasWidget alertes={data.alertesStock} />

              <div className="rounded-xl border-[1.5px] border-slate-300 bg-white p-4 shadow-card space-y-3">
                <h2 className="text-base font-extrabold text-brand-primary">
                  Derniers mouvements de stock
                </h2>
                {data.mouvementsRecents.length === 0 ? (
                  <p className="text-sm text-slate-500">Aucun mouvement récent.</p>
                ) : (
                  <div className="space-y-2">
                    {data.mouvementsRecents.map((m) => (
                      <div
                        key={m.id}
                        className="flex items-center justify-between gap-2 rounded-lg bg-surface-container-low px-3 py-2"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-brand-primary">
                            {m.produitNom}
                          </p>
                          <p className="text-xs text-slate-600">
                            {formatDateTime(m.createdAt)}
                          </p>
                        </div>
                        <Badge tone={m.type === 'entree' ? 'success' : 'danger'}>
                          {m.type === 'entree' ? `+${m.quantite}` : `-${m.quantite}`}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </DataState>
    </div>
  );
}
