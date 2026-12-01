import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Users } from 'lucide-react';
import { useAuth } from '../../../auth/useAuth';
import { ROLES } from '../../../config/constants';
import { getDashboardData } from '../api';
import { formatFCFA } from '../../../lib/format';
import { normalizeError } from '../../../lib/api/errors';
import { Button } from '../../../components/ui/Button';
import { MoneyText } from '../../../components/shared/MoneyText';
import { DataState } from '../../../components/shared/DataState';
import { KpiCard } from '../components/KpiCard';
import { StockBasWidget } from '../components/StockBasWidget';

export function DashboardDirectionPage() {
  const { user, activeAgenceId, activeAgence, can } = useAuth();
  const isAdmin = user?.role === ROLES.ADMIN;

  const [scopeAll, setScopeAll] = useState(isAdmin);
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
          allAgencies: isAdmin && scopeAll,
        })
      );
    } catch (err) {
      setError(normalizeError(err).message);
    } finally {
      setLoading(false);
    }
  }, [user?.role, activeAgenceId, isAdmin, scopeAll]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-brand-primary">
            Tableau de Bord Direction
          </h1>
          <p className="text-sm text-slate-600">
            Périmètre :{' '}
            <strong>
              {isAdmin && scopeAll ? 'Toutes les agences' : activeAgence?.nom}
            </strong>
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {isAdmin && (
            <Button
              variant="secondary"
              onClick={() => setScopeAll((v) => !v)}
              className="min-h-[44px]"
            >
              {scopeAll ? 'Filtrer agence active' : 'Vue toutes agences'}
            </Button>
          )}
          {can('utilisateurs.gerer') && (
            <Link to="/utilisateurs">
              <Button variant="primary" className="min-h-[44px]">
                <Users className="h-4 w-4" />
                <span>Utilisateurs</span>
              </Button>
            </Link>
          )}
          {can('ventes.creer') && (
            <Link to="/caisse">
              <Button variant="cta">
                <ShoppingCart className="h-5 w-5" />
                <span>Caisse</span>
              </Button>
            </Link>
          )}
        </div>
      </div>

      <DataState loading={loading} error={error} empty={!data} onRetry={load}>
        {data && (
          <div className="space-y-5">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <KpiCard
                title="Chiffre d'affaires"
                value={formatFCFA(data.caTotal)}
                subtitle="Ventes validées"
                tone="accent"
              />
              <KpiCard
                title="Dettes clients en attente"
                value={formatFCFA(data.dettesEnAttente)}
                subtitle={`${data.nbVentes} vente(s) • Panier : ${formatFCFA(data.panierMoyen)}`}
                tone={data.dettesEnAttente > 0 ? 'danger' : 'default'}
              />
              <KpiCard
                title="Remises / Commandes"
                value={`${data.remisesEnAttente} / ${data.commandesEnCours}`}
                subtitle="Remises à valider / Commandes en cours"
              />
              <KpiCard
                title="Alertes stock"
                value={data.alertesStock.length}
                subtitle="Articles sous le seuil minimum"
                tone={data.alertesStock.length > 0 ? 'danger' : 'default'}
              />
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <div className="rounded-xl border-[1.5px] border-slate-300 bg-white p-4 shadow-card space-y-3">
                <h2 className="text-base font-extrabold text-brand-primary">
                  Produits les plus vendus
                </h2>
                {data.topProduits.length === 0 ? (
                  <p className="text-sm text-slate-500">Aucune vente pour le moment.</p>
                ) : (
                  <div className="space-y-2">
                    {data.topProduits.map((p) => (
                      <div
                        key={p.produitId}
                        className="flex items-center justify-between gap-2 rounded-lg bg-surface-container-low px-3 py-2"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-brand-primary">
                            {p.nom}
                          </p>
                          <p className="text-xs text-slate-600">
                            {p.quantite} unité(s) vendue(s)
                          </p>
                        </div>
                        <MoneyText amount={p.montant} />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <StockBasWidget alertes={data.alertesStock} />
            </div>
          </div>
        )}
      </DataState>
    </div>
  );
}
