import { useCallback, useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import { useAuth } from '../../../auth/useAuth';
import { REMISE_STATUTS } from '../../../config/constants';
import { listRemises, traiterRemise } from '../api';
import { formatDateTime } from '../../../lib/format';
import { normalizeError } from '../../../lib/api/errors';
import { Button } from '../../../components/ui/Button';
import { Badge } from '../../../components/ui/Badge';
import { Alert } from '../../../components/ui/Alert';
import { MoneyText } from '../../../components/shared/MoneyText';
import { DataState } from '../../../components/shared/DataState';

export function RemisesPage() {
  const { user, activeAgenceId, remisePlafonds, refreshParametres } = useAuth();
  const [remises, setRemises] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const plafond = Number(remisePlafonds?.[user?.role] ?? 0);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [remisesList] = await Promise.all([
        listRemises(user?.role === 'admin' ? null : activeAgenceId),
        refreshParametres(),
      ]);
      setRemises(remisesList);
    } catch (err) {
      setError(normalizeError(err).message);
    } finally {
      setLoading(false);
    }
  }, [user?.role, activeAgenceId, refreshParametres]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleDecision(id, decision) {
    setBusyId(id);
    setFeedback(null);
    try {
      await traiterRemise(id, {
        decision,
        role: user.role,
        auteur: user.nom,
        plafond,
      });
      setFeedback({
        type: 'success',
        text: decision === 'approuvee' ? 'Remise approuvée.' : 'Remise refusée.',
      });
      await load();
    } catch (err) {
      setFeedback({ type: 'error', text: normalizeError(err).message });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-brand-primary">
          Remises en Attente d&apos;Approbation
        </h1>
        <p className="text-sm text-slate-600">
          Votre plafond de validation : <strong>{plafond} %</strong> (R10).
        </p>
      </div>

      {feedback && <Alert type={feedback.type}>{feedback.text}</Alert>}

      <DataState
        loading={loading}
        error={error}
        empty={remises.length === 0}
        onRetry={load}
        emptyTitle="Aucune demande de remise"
      >
        <div className="space-y-3">
          {remises.map((r) => {
            const st = REMISE_STATUTS[r.statut] || { label: r.statut, tone: 'neutral' };
            return (
              <div
                key={r.id}
                className="rounded-xl border-[1.5px] border-slate-300 bg-white p-4 shadow-card space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-base font-extrabold text-brand-primary">
                        {r.pourcentage} % — {r.clientNom}
                      </span>
                      <Badge tone={st.tone}>{st.label}</Badge>
                    </div>
                    <p className="text-xs text-slate-600">
                      Demandé par {r.demandeur} • {formatDateTime(r.createdAt)}
                    </p>
                    <p className="mt-1 text-sm text-slate-700">Motif : {r.motif}</p>
                  </div>

                  <div className="text-right">
                    <p className="text-xs text-slate-500">Montant remise</p>
                    <MoneyText amount={r.montantRemise} danger className="text-lg" />
                    <p className="text-xs text-slate-500">
                      sur <MoneyText amount={r.montantBrut} />
                    </p>
                  </div>
                </div>

                {r.statut === 'en_attente' ? (
                  <div className="flex gap-2">
                    <Button
                      variant="primary"
                      loading={busyId === r.id}
                      onClick={() => handleDecision(r.id, 'approuvee')}
                    >
                      <Check className="h-4 w-4" />
                      <span>Approuver</span>
                    </Button>
                    <Button
                      variant="danger"
                      loading={busyId === r.id}
                      onClick={() => handleDecision(r.id, 'refusee')}
                    >
                      <X className="h-4 w-4" />
                      <span>Refuser</span>
                    </Button>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">Traité par {r.traitePar}</p>
                )}
              </div>
            );
          })}
        </div>
      </DataState>
    </div>
  );
}
