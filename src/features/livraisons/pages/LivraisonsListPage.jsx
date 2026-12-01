import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Truck, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../../auth/useAuth';
import { LIVRAISON_STATUTS } from '../../../config/constants';
import { listLivraisons, updateLivraisonStatut } from '../api';
import { formatDateTime } from '../../../lib/format';
import { normalizeError } from '../../../lib/api/errors';
import { Button } from '../../../components/ui/Button';
import { Badge } from '../../../components/ui/Badge';
import { Alert } from '../../../components/ui/Alert';
import { MoneyText } from '../../../components/shared/MoneyText';
import { DataState } from '../../../components/shared/DataState';

export function LivraisonsListPage() {
  const { activeAgenceId } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setItems(await listLivraisons(activeAgenceId));
    } catch (err) {
      setError(normalizeError(err).message);
    } finally {
      setLoading(false);
    }
  }, [activeAgenceId]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleNextStatus(bl, nextStatut) {
    setBusyId(bl.id);
    setFeedback(null);
    try {
      await updateLivraisonStatut(bl.id, nextStatut);
      setFeedback({ type: 'success', text: `Statut mis à jour pour ${bl.numero}.` });
      await load();
    } catch (err) {
      setFeedback({ type: 'error', text: normalizeError(err).message });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-brand-primary">
            Bons de Livraison Chantier
          </h1>
          <p className="text-sm text-slate-600">
            Suivi des expéditions (un bon par vente au maximum — R19).
          </p>
        </div>
        <Link to="/livraisons/nouvelle">
          <Button variant="cta">
            <Plus className="h-5 w-5" />
            <span>Nouveau bon</span>
          </Button>
        </Link>
      </div>

      {feedback && <Alert type={feedback.type}>{feedback.text}</Alert>}

      <DataState
        loading={loading}
        error={error}
        empty={items.length === 0}
        onRetry={load}
        emptyTitle="Aucune livraison"
      >
        <div className="space-y-3">
          {items.map((bl) => {
            const st = LIVRAISON_STATUTS[bl.statut] || {
              label: bl.statut,
              tone: 'neutral',
            };
            return (
              <div
                key={bl.id}
                className="rounded-xl border-[1.5px] border-slate-300 bg-white p-4 shadow-card space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-extrabold">
                        {bl.numero}
                      </span>
                      <Badge tone={st.tone}>{st.label}</Badge>
                      <span className="text-xs font-semibold text-slate-500">
                        Vente : {bl.venteNumero}
                      </span>
                    </div>
                    <p className="mt-1 text-base font-extrabold text-brand-primary">
                      {bl.clientNom} — {bl.adresseChantier}
                    </p>
                    <p className="text-xs text-slate-600">
                      Chauffeur : {bl.chauffeur}{' '}
                      {bl.immatriculation ? `(${bl.immatriculation})` : ''} •{' '}
                      {formatDateTime(bl.createdAt)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-500">Transport</p>
                    <MoneyText amount={bl.fraisLivraison} />
                  </div>
                </div>

                {bl.statut === 'prepare' && (
                  <Button
                    variant="primary"
                    loading={busyId === bl.id}
                    onClick={() => handleNextStatus(bl, 'en_route')}
                  >
                    <Truck className="h-4 w-4" />
                    <span>Marquer En route</span>
                  </Button>
                )}
                {bl.statut === 'en_route' && (
                  <Button
                    variant="cta"
                    loading={busyId === bl.id}
                    onClick={() => handleNextStatus(bl, 'livre')}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Marquer Livré chantier</span>
                  </Button>
                )}
              </div>
            );
          })}
        </div>
      </DataState>
    </div>
  );
}
