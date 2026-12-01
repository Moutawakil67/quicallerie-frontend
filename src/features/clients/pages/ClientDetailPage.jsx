import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Wallet } from 'lucide-react';
import { getClientDetail } from '../api';
import { formatDateTime } from '../../../lib/format';
import { normalizeError } from '../../../lib/api/errors';
import { Button } from '../../../components/ui/Button';
import { Badge } from '../../../components/ui/Badge';
import { MoneyText } from '../../../components/shared/MoneyText';
import { StatusBadge } from '../../../components/shared/StatusBadge';
import { DataState } from '../../../components/shared/DataState';

export function ClientDetailPage() {
  const { id } = useParams();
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
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link to="/clients">
          <Button variant="secondary" className="min-h-[44px]">
            <ArrowLeft className="h-4 w-4" />
            <span>Clients</span>
          </Button>
        </Link>
        {client && (
          <Link to={`/clients/${client.id}/dettes`}>
            <Button variant={client.resteDu > 0 ? 'danger' : 'primary'}>
              <Wallet className="h-4 w-4" />
              <span>Compte de dettes</span>
            </Button>
          </Link>
        )}
      </div>

      <DataState loading={loading} error={error} empty={!client} onRetry={load}>
        {client && (
          <div className="space-y-5">
            <div className="rounded-xl border-[1.5px] border-brand-primary bg-white p-5 shadow-card space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h1 className="text-2xl font-extrabold text-brand-primary">
                    {client.nom}
                  </h1>
                  <p className="text-sm text-slate-600">
                    {client.telephone} {client.adresse ? `• ${client.adresse}` : ''}
                  </p>
                </div>
                <Badge tone="info">Score fidélité : {client.scoreInfo.score} / 100</Badge>
              </div>

              {/* Décomposition score CDC §7.2 */}
              <div className="grid gap-2 rounded-lg bg-surface-container-low p-3 text-xs sm:grid-cols-3">
                <div>
                  <p className="font-bold text-slate-600">A — Montant (40 %)</p>
                  <p className="text-base font-extrabold">{client.scoreInfo.critereA} / 100</p>
                </div>
                <div>
                  <p className="font-bold text-slate-600">B — Fréquence (30 %)</p>
                  <p className="text-base font-extrabold">{client.scoreInfo.critereB} / 100</p>
                </div>
                <div>
                  <p className="font-bold text-slate-600">C — Fiabilité paiement (30 %)</p>
                  <p className="text-base font-extrabold">{client.scoreInfo.critereC} / 100</p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-slate-200 pt-3">
                <span className="text-sm font-bold text-slate-600">
                  Solde débiteur actuel
                </span>
                <MoneyText
                  amount={client.resteDu}
                  danger={client.resteDu > 0}
                  className="text-xl"
                />
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="text-lg font-extrabold text-brand-primary">
                Historique des achats ({client.ventes.length})
              </h2>
              {client.ventes.length === 0 ? (
                <p className="text-sm text-slate-500">Aucun achat enregistré.</p>
              ) : (
                <div className="space-y-2">
                  {client.ventes.map((v) => (
                    <Link
                      key={v.id}
                      to={`/ventes/${v.id}`}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-300 bg-white p-3.5 hover:border-brand-primary"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm font-bold">{v.numero}</span>
                          <StatusBadge status={v.statut} />
                          <Badge tone="neutral">{v.modePaiement}</Badge>
                        </div>
                        <p className="text-xs text-slate-500">
                          {formatDateTime(v.createdAt)}
                        </p>
                      </div>
                      <MoneyText amount={v.total} />
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </DataState>
    </div>
  );
}
