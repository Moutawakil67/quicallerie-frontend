import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Banknote } from 'lucide-react';
import { useAuth } from '../../../auth/useAuth';
import { getClientDetail } from '../../clients/api';
import { formatDate } from '../../../lib/format';
import { normalizeError } from '../../../lib/api/errors';
import { Button } from '../../../components/ui/Button';
import { MoneyText } from '../../../components/shared/MoneyText';
import { DataState } from '../../../components/shared/DataState';

export function ClientDettesPage() {
  const { id } = useParams();
  const { can } = useAuth();
  const canPay = can('dettes.gerer');

  const [client, setClient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setClient(await getClientDetail(id));
    } catch (err) {
      setError(normalizeError(err).message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex items-center justify-between">
        <Link to={`/clients/${id}`}>
          <Button variant="secondary" className="min-h-[44px]">
            <ArrowLeft className="h-4 w-4" />
            <span>Fiche client</span>
          </Button>
        </Link>
      </div>

      <DataState loading={loading} error={error} empty={!client} onRetry={load}>
        {client && (
          <div className="space-y-5">
            <div>
              <h1 className="text-2xl font-extrabold text-brand-primary">
                Carnet de Dettes — {client.nom}
              </h1>
              <p className="text-sm text-slate-600">{client.telephone}</p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-300 bg-white p-4">
                <p className="text-xs font-bold uppercase text-slate-500">Total crédits</p>
                <MoneyText amount={client.totalDettes} className="text-xl" />
              </div>
              <div className="rounded-xl border border-slate-300 bg-white p-4">
                <p className="text-xs font-bold uppercase text-slate-500">Total réglé</p>
                <MoneyText amount={client.totalPaye} className="text-xl" />
              </div>
              <div className="rounded-xl border-[1.5px] border-btp-danger bg-btp-danger-light/40 p-4">
                <p className="text-xs font-bold uppercase text-btp-danger-dark">Reste dû</p>
                <MoneyText
                  amount={client.resteDu}
                  danger={client.resteDu > 0}
                  className="text-2xl"
                />
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="text-lg font-extrabold text-brand-primary">
                Factures à crédit ({client.credits.length})
              </h2>

              {client.credits.length === 0 ? (
                <p className="rounded-xl border border-slate-300 bg-white p-4 text-sm text-slate-600">
                  Aucune vente à crédit pour ce client.
                </p>
              ) : (
                client.credits.map((v) => (
                  <div
                    key={v.id}
                    className="rounded-xl border-[1.5px] border-slate-300 bg-white p-4 shadow-card space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-mono text-sm font-extrabold text-brand-primary">
                          {v.numero}
                        </p>
                        <p className="text-xs text-slate-600">
                          Émise le {formatDate(v.createdAt)} • Échéance :{' '}
                          {formatDate(v.dateEcheance)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-slate-500">Reste dû</p>
                        <MoneyText
                          amount={v.soldeRestant}
                          danger={v.soldeRestant > 0}
                          className="text-lg"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                      <span>
                        Montant : <MoneyText amount={v.total} /> • Réglé :{' '}
                        <MoneyText amount={v.montantPaye} />
                      </span>
                      {canPay && v.soldeRestant > 0 && (
                        <Link to={`/dettes/${v.id}/paiement`}>
                          <Button variant="cta" className="min-h-[44px]">
                            <Banknote className="h-4 w-4" />
                            <span>Enregistrer paiement</span>
                          </Button>
                        </Link>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </DataState>
    </div>
  );
}
