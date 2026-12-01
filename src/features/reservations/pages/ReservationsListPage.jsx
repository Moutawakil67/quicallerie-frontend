import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Unlock, ShoppingCart } from 'lucide-react';
import { useAuth } from '../../../auth/useAuth';
import { RESERVATION_STATUTS } from '../../../config/constants';
import {
  honorerReservation,
  libererReservation,
  listReservations,
} from '../api';
import { formatDate } from '../../../lib/format';
import { normalizeError } from '../../../lib/api/errors';
import { Button } from '../../../components/ui/Button';
import { Badge } from '../../../components/ui/Badge';
import { Alert } from '../../../components/ui/Alert';
import { Modal } from '../../../components/ui/Modal';
import { DataState } from '../../../components/shared/DataState';

export function ReservationsListPage() {
  const { user, activeAgenceId, can } = useAuth();
  const navigate = useNavigate();

  const canRelease = can('reservations.liberer');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState(null);

  const [releaseTarget, setReleaseTarget] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setItems(await listReservations(activeAgenceId));
    } catch (err) {
      setError(normalizeError(err).message);
    } finally {
      setLoading(false);
    }
  }, [activeAgenceId]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleConfirmRelease() {
    if (!releaseTarget) return;
    setBusyId(releaseTarget.id);
    setFeedback(null);
    try {
      await libererReservation(releaseTarget.id, { role: user.role });
      setFeedback({
        type: 'success',
        text: `Stock libéré pour ${releaseTarget.numero}.`,
      });
      setReleaseTarget(null);
      await load();
    } catch (err) {
      setFeedback({ type: 'error', text: normalizeError(err).message });
      setReleaseTarget(null);
    } finally {
      setBusyId(null);
    }
  }

  async function handleHonorer(res) {
    setBusyId(res.id);
    setFeedback(null);
    try {
      const vente = await honorerReservation(res.id, {
        caissierId: user.id,
        caissierNom: user.nom,
      });
      navigate(`/ventes/${vente.id}`);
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
            Réservations Matériaux (7 jours)
          </h1>
          <p className="text-sm text-slate-600">
            Le stock réservé est bloqué jusqu&apos;à expiration ou libération (R12).
          </p>
        </div>

        <Link to="/reservations/nouvelle">
          <Button variant="cta">
            <Plus className="h-5 w-5" />
            <span>Nouvelle réservation</span>
          </Button>
        </Link>
      </div>

      {feedback && <Alert type={feedback.type}>{feedback.text}</Alert>}

      <DataState
        loading={loading}
        error={error}
        empty={items.length === 0}
        onRetry={load}
        emptyTitle="Aucune réservation"
      >
        <div className="space-y-3">
          {items.map((r) => {
            const st = RESERVATION_STATUTS[r.statut] || {
              label: r.statut,
              tone: 'neutral',
            };
            return (
              <div
                key={r.id}
                className="rounded-xl border-[1.5px] border-slate-300 bg-white p-4 shadow-card space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-extrabold">{r.numero}</span>
                      <Badge tone={st.tone}>{st.label}</Badge>
                    </div>
                    <p className="mt-1 text-base font-extrabold text-brand-primary">
                      {r.produitNom} — <strong>{r.quantite}</strong> unité(s)
                    </p>
                    <p className="text-xs text-slate-600">
                      Client : {r.clientNom} • Expire le {formatDate(r.expireAt)}
                    </p>
                  </div>
                </div>

                {r.statut === 'active' && (
                  <div className="flex flex-wrap gap-2">
                    {can('ventes.creer') && (
                      <Button
                        variant="primary"
                        loading={busyId === r.id}
                        onClick={() => handleHonorer(r)}
                      >
                        <ShoppingCart className="h-4 w-4" />
                        <span>Convertir en vente</span>
                      </Button>
                    )}
                    {canRelease && (
                      <Button
                        variant="danger"
                        onClick={() => setReleaseTarget(r)}
                      >
                        <Unlock className="h-4 w-4" />
                        <span>Libérer le stock</span>
                      </Button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </DataState>

      <Modal
        open={Boolean(releaseTarget)}
        title="Libérer la réservation"
        onClose={() => !busyId && setReleaseTarget(null)}
        footer={
          <>
            <Button
              variant="secondary"
              disabled={Boolean(busyId)}
              onClick={() => setReleaseTarget(null)}
            >
              Annuler
            </Button>
            <Button
              variant="danger"
              loading={Boolean(busyId)}
              onClick={handleConfirmRelease}
            >
              Libérer maintenant
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-700">
          Confirmer la libération de <strong>{releaseTarget?.quantite}</strong> unité(s)
          de <strong>{releaseTarget?.produitNom}</strong> ?
        </p>
      </Modal>
    </div>
  );
}
