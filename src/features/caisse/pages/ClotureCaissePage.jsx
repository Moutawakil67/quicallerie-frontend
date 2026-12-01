import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, FileText } from 'lucide-react';
import { useAuth } from '../../../auth/useAuth';
import { getPrevisionCloture, listClotures, validerCloture } from '../api';
import { formatDate, formatFCFA } from '../../../lib/format';
import { normalizeError } from '../../../lib/api/errors';
import { Button } from '../../../components/ui/Button';
import { Alert } from '../../../components/ui/Alert';
import { Modal } from '../../../components/ui/Modal';
import { MoneyText } from '../../../components/shared/MoneyText';
import { DataState } from '../../../components/shared/DataState';

export function ClotureCaissePage() {
  const { user, activeAgenceId, activeAgence } = useAuth();
  const today = new Date().toISOString().slice(0, 10);

  const [prevision, setPrevision] = useState(null);
  const [historique, setHistorique] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [prev, hist] = await Promise.all([
        getPrevisionCloture(activeAgenceId, today),
        listClotures(activeAgenceId),
      ]);
      setPrevision(prev);
      setHistorique(hist);
    } catch (err) {
      setError(normalizeError(err).message);
    } finally {
      setLoading(false);
    }
  }, [activeAgenceId, today]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleConfirmCloture() {
    setSubmitting(true);
    setFeedback(null);
    try {
      const clo = await validerCloture({
        agenceId: activeAgenceId,
        date: today,
        auteur: user?.nom || 'Caissier',
      });
      setConfirmOpen(false);
      setFeedback({
        type: 'success',
        text: `Clôture ${clo.numero} validée et figée pour aujourd'hui (R15).`,
      });
      await load();
    } catch (err) {
      setFeedback({ type: 'error', text: normalizeError(err).message });
      setConfirmOpen(false);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-brand-primary">
          Clôture de Caisse Journalière
        </h1>
        <p className="text-sm text-slate-600">
          {activeAgence?.nom} • Journée du {formatDate(today)} (R15)
        </p>
      </div>

      {feedback && <Alert type={feedback.type}>{feedback.text}</Alert>}

      <DataState loading={loading} error={error} empty={!prevision} onRetry={load}>
        {prevision && (
          <div className="space-y-5">
            {prevision.dejaCloturee && (
              <Alert type="warning" title="Caisse déjà clôturée aujourd'hui (R15)">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span>
                    La clôture <strong>{prevision.clotureExistante?.numero}</strong> est
                    figée et ne peut plus être modifiée.
                  </span>
                  <Link
                    to={`/caisse/cloture/${prevision.clotureExistante?.id}`}
                    className="font-bold underline"
                  >
                    Voir le procès-verbal
                  </Link>
                </div>
              </Alert>
            )}

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <div className="rounded-xl border border-slate-300 bg-white p-4">
                <p className="text-xs font-bold uppercase text-slate-500">Espèces</p>
                <MoneyText amount={prevision.totalEspeces} className="text-xl" />
              </div>
              <div className="rounded-xl border border-slate-300 bg-white p-4">
                <p className="text-xs font-bold uppercase text-slate-500">Mobile Money</p>
                <MoneyText amount={prevision.totalMomo} className="text-xl" />
              </div>
              <div className="rounded-xl border border-slate-300 bg-white p-4">
                <p className="text-xs font-bold uppercase text-slate-500">Crédit</p>
                <MoneyText amount={prevision.totalCredit} className="text-xl" />
              </div>
              <div className="rounded-xl border border-slate-300 bg-white p-4">
                <p className="text-xs font-bold uppercase text-slate-500">Dépenses</p>
                <MoneyText amount={prevision.totalDepenses} danger className="text-xl" />
              </div>
              <div className="rounded-xl border-[1.5px] border-brand-primary bg-brand-accent-light/40 p-4">
                <p className="text-xs font-bold uppercase text-brand-primary">Bénéfice net</p>
                <MoneyText amount={prevision.beneficeNet} className="text-xl" />
              </div>
            </div>

            {!prevision.dejaCloturee && (
              <Button variant="cta" onClick={() => setConfirmOpen(true)}>
                <Lock className="h-5 w-5" />
                <span>Clôturer et figer la journée</span>
              </Button>
            )}
          </div>
        )}
      </DataState>

      <div className="space-y-3">
        <h2 className="text-lg font-extrabold text-brand-primary">
          Historique des clôtures
        </h2>
        {historique.length === 0 ? (
          <p className="text-sm text-slate-500">Aucune clôture enregistrée.</p>
        ) : (
          <div className="space-y-2">
            {historique.map((c) => (
              <Link
                key={c.id}
                to={`/caisse/cloture/${c.id}`}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-300 bg-white p-4 hover:border-brand-primary"
              >
                <div>
                  <p className="font-mono text-sm font-extrabold text-brand-primary">
                    {c.numero} • {formatDate(c.date)}
                  </p>
                  <p className="text-xs text-slate-600">
                    {c.agenceNom} • Par {c.auteur}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="tabular-nums font-bold text-btp-success-dark">
                    Net : {formatFCFA(c.beneficeNet)}
                  </span>
                  <FileText className="h-4 w-4 text-slate-500" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      <Modal
        open={confirmOpen}
        title="Confirmer la clôture définitive"
        onClose={() => !submitting && setConfirmOpen(false)}
        footer={
          <>
            <Button
              variant="secondary"
              disabled={submitting}
              onClick={() => setConfirmOpen(false)}
            >
              Annuler
            </Button>
            <Button variant="cta" loading={submitting} onClick={handleConfirmCloture}>
              Valider la clôture
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-700">
          Une fois validée, la clôture du <strong>{formatDate(today)}</strong> sera
          figée et aucune autre clôture ne sera acceptée aujourd&apos;hui (R15).
        </p>
      </Modal>
    </div>
  );
}
