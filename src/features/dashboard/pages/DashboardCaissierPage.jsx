import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import { useAuth } from '../../../auth/useAuth';
import { getDashboardData } from '../api';
import { formatFCFA } from '../../../lib/format';
import { normalizeError } from '../../../lib/api/errors';
import { Button } from '../../../components/ui/Button';
import { DataState } from '../../../components/shared/DataState';
import { KpiCard } from '../components/KpiCard';
import { StockBasWidget } from '../components/StockBasWidget';

export function DashboardCaissierPage() {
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
            Tableau de Bord Caissier
          </h1>
          <p className="text-sm text-slate-600">{activeAgence?.nom}</p>
        </div>
        <Link to="/caisse">
          <Button variant="cta">
            <ShoppingCart className="h-5 w-5" />
            <span>Nouvelle vente</span>
          </Button>
        </Link>
      </div>

      <DataState loading={loading} error={error} empty={!data} onRetry={load}>
        {data && (
          <div className="space-y-5">
            <div className="grid gap-3 sm:grid-cols-3">
              <KpiCard
                title="Total ventes"
                value={formatFCFA(data.caTotal)}
                subtitle={`${data.nbVentes} vente(s) validée(s)`}
                tone="accent"
              />
              <KpiCard
                title="Dettes clients en cours"
                value={formatFCFA(data.dettesEnAttente)}
                tone={data.dettesEnAttente > 0 ? 'danger' : 'default'}
              />
              <KpiCard
                title="Panier moyen"
                value={formatFCFA(data.panierMoyen)}
              />
            </div>

            <StockBasWidget alertes={data.alertesStock} />
          </div>
        )}
      </DataState>
    </div>
  );
}
