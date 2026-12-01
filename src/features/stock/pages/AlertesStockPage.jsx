import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ArrowLeftRight } from 'lucide-react';
import { useAuth } from '../../../auth/useAuth';
import { getAlertesStock } from '../api';
import { normalizeError } from '../../../lib/api/errors';
import { Button } from '../../../components/ui/Button';
import { Alert } from '../../../components/ui/Alert';
import { StockBadge } from '../../../components/shared/StockBadge';
import { DataState } from '../../../components/shared/DataState';

export function AlertesStockPage() {
  const { activeAgenceId, activeAgence, can } = useAuth();
  const [alertes, setAlertes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAlertes = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setAlertes(await getAlertesStock(activeAgenceId));
    } catch (err) {
      setError(normalizeError(err).message);
    } finally {
      setLoading(false);
    }
  }, [activeAgenceId]);

  useEffect(() => {
    loadAlertes();
  }, [loadAlertes]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-brand-primary">
            Alertes Stock &amp; Ruptures
          </h1>
          <p className="text-sm text-slate-600">
            Site suivi : <strong>{activeAgence?.nom}</strong> (R7).
          </p>
        </div>

        {can('stock.mouvement') && (
          <Link to="/stock/mouvements">
            <Button variant="primary">
              <ArrowLeftRight className="h-4 w-4" />
              <span>Réapprovisionner</span>
            </Button>
          </Link>
        )}
      </div>

      <DataState
        loading={loading}
        error={error}
        empty={false}
        onRetry={loadAlertes}
      >
        {alertes.length === 0 ? (
          <Alert type="success" title="Aucune alerte de stock">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" />
              <span>Tous les produits de {activeAgence?.nom} sont au-dessus du seuil minimum.</span>
            </div>
          </Alert>
        ) : (
          <div className="space-y-3">
            {alertes.map((item) => (
              <div
                key={item.id}
                className={`rounded-xl border-[1.5px] bg-white p-4 shadow-card space-y-2 ${
                  item.enRupture ? 'border-btp-danger' : 'border-amber-400'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono text-xs font-bold text-slate-500">
                      {item.reference}
                    </span>
                    <h2 className="text-base font-extrabold text-brand-primary">
                      {item.nom}
                    </h2>
                    <p className="text-xs text-slate-600">
                      Seuil minimum : {item.stockMinimum} {item.unite}
                    </p>
                  </div>
                  <StockBadge
                    quantity={item.stockLocal}
                    minimum={item.stockMinimum}
                    unite={item.unite}
                  />
                </div>

                {item.autresAgences.length > 0 ? (
                  <div className="rounded-lg bg-btp-info-light px-3 py-2 text-xs font-bold text-btp-info">
                    Disponible ailleurs :{' '}
                    {item.autresAgences
                      .map((a) => `${a.agenceNom} (${a.quantite} ${item.unite})`)
                      .join(' • ')}
                  </div>
                ) : (
                  <div className="rounded-lg bg-btp-danger-light px-3 py-2 text-xs font-bold text-btp-danger-dark">
                    Aucune disponibilité dans les autres dépôts.
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </DataState>
    </div>
  );
}
