import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Ban, Printer, FileText } from 'lucide-react';
import { useAuth } from '../../../auth/useAuth';
import { annulerVente, getVente } from '../api';
import { formatDate, formatDateTime } from '../../../lib/format';
import { normalizeError } from '../../../lib/api/errors';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Alert } from '../../../components/ui/Alert';
import { Modal } from '../../../components/ui/Modal';
import { Table } from '../../../components/ui/Table';
import { Badge } from '../../../components/ui/Badge';
import { MoneyText } from '../../../components/shared/MoneyText';
import { StatusBadge } from '../../../components/shared/StatusBadge';
import { DataState } from '../../../components/shared/DataState';

export function VenteDetailPage() {
  const { id } = useParams();
  const { user, can } = useAuth();
  const canCancel = can('ventes.annuler');

  const [vente, setVente] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [cancelOpen, setCancelOpen] = useState(false);
  const [motif, setMotif] = useState('');
  const [motifError, setMotifError] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const loadVente = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setVente(await getVente(id));
    } catch (err) {
      setError(normalizeError(err).message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadVente();
  }, [loadVente]);

  async function handleConfirmCancel(e) {
    e.preventDefault();
    if (!motif.trim()) {
      setMotifError("Le motif d'annulation est obligatoire (R16).");
      return;
    }

    setCancelling(true);
    setMotifError('');
    try {
      const updated = await annulerVente(vente.id, {
        motif,
        role: user.role,
        auteur: user.nom,
      });
      setVente(updated);
      setCancelOpen(false);
      setMotif('');
      setFeedback({
        type: 'success',
        text: 'Vente annulée, stock restauré (R6) et dette éventuelle annulée (R17).',
      });
    } catch (err) {
      setMotifError(normalizeError(err).message);
    } finally {
      setCancelling(false);
    }
  }

  const columns = [
    { key: 'nom', label: 'Article' },
    {
      key: 'tarif',
      label: 'Tarif',
      render: (r) => (r.tarif === 'gros' ? 'Gros' : 'Détail'),
    },
    { key: 'quantite', label: 'Qté', className: 'tabular-nums font-bold' },
    {
      key: 'prixUnitaire',
      label: 'PU',
      render: (r) => <MoneyText amount={r.prixUnitaire} />,
    },
    {
      key: 'sousTotal',
      label: 'Sous-total',
      render: (r) => <MoneyText amount={r.sousTotal} />,
    },
  ];

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link to="/ventes">
          <Button variant="secondary" className="min-h-[44px]">
            <ArrowLeft className="h-4 w-4" />
            <span>Journal</span>
          </Button>
        </Link>

        <div className="flex flex-wrap gap-2">
          {vente && (
            <>
              <Link to={`/ventes/${vente.id}/recu`}>
                <Button variant="secondary" className="min-h-[44px]">
                  <Printer className="h-4 w-4" />
                  <span>Reçu 80mm</span>
                </Button>
              </Link>
              <Link to={`/ventes/${vente.id}/facture`}>
                <Button variant="secondary" className="min-h-[44px]">
                  <FileText className="h-4 w-4" />
                  <span>Facture A4</span>
                </Button>
              </Link>
            </>
          )}
          {vente && canCancel && vente.statut === 'validee' && (
            <Button variant="danger" onClick={() => setCancelOpen(true)}>
              <Ban className="h-4 w-4" />
              <span>Annuler</span>
            </Button>
          )}
        </div>
      </div>

      {feedback && <Alert type={feedback.type}>{feedback.text}</Alert>}

      <DataState loading={loading} error={error} empty={!vente} onRetry={loadVente}>
        {vente && (
          <div className="space-y-4">
            <div className="rounded-xl border-[1.5px] border-brand-primary bg-white p-5 shadow-card space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-mono text-lg font-extrabold text-brand-primary">
                    {vente.numero}
                  </p>
                  <p className="text-xs text-slate-600">
                    {formatDateTime(vente.createdAt)} • Client :{' '}
                    <strong>{vente.clientNom || 'Comptoir'}</strong>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone="info">{vente.modePaiement?.toUpperCase()}</Badge>
                  <StatusBadge status={vente.statut} />
                </div>
              </div>

              {vente.referencePaiement && (
                <p className="text-xs font-semibold text-btp-info">
                  Référence {vente.operateurMomo} : {vente.referencePaiement}
                </p>
              )}

              {vente.statut === 'annulee' && (
                <Alert type="error" title="Vente annulée">
                  Motif : {vente.motifAnnulation} (par {vente.annulePar})
                </Alert>
              )}

              <div className="grid gap-2 border-t border-slate-200 pt-3 sm:grid-cols-3">
                <div>
                  <p className="text-xs text-slate-500">Total net</p>
                  <MoneyText amount={vente.total} className="text-xl" />
                </div>
                <div>
                  <p className="text-xs text-slate-500">Payé</p>
                  <MoneyText amount={vente.montantPaye ?? vente.total} />
                </div>
                <div>
                  <p className="text-xs text-slate-500">Reste dû</p>
                  <MoneyText
                    amount={vente.soldeRestant || 0}
                    danger={(vente.soldeRestant || 0) > 0}
                  />
                  {vente.dateEcheance && vente.soldeRestant > 0 && (
                    <p className="text-xs text-slate-500">
                      Échéance : {formatDate(vente.dateEcheance)}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <Table
              columns={columns}
              rows={vente.lignes.map((l, idx) => ({ ...l, key: idx }))}
              keyField="key"
            />
          </div>
        )}
      </DataState>

      <Modal
        open={cancelOpen}
        title={`Annuler ${vente?.numero || 'la vente'}`}
        onClose={() => !cancelling && setCancelOpen(false)}
      >
        <form onSubmit={handleConfirmCancel} className="space-y-4">
          <Alert type="warning">
            Restaure le stock (R6) et annule la dette associée si vente à crédit (R17).
          </Alert>
          <Input
            label="Motif d'annulation (obligatoire)"
            required
            placeholder="Ex: Erreur de caisse, client rétracté..."
            value={motif}
            onChange={(e) => {
              setMotif(e.target.value);
              setMotifError('');
            }}
            error={motifError}
          />
          <div className="flex justify-end gap-2">
            <Button
              variant="secondary"
              disabled={cancelling}
              onClick={() => setCancelOpen(false)}
            >
              Fermer
            </Button>
            <Button type="submit" variant="danger" loading={cancelling}>
              Confirmer l&apos;annulation
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
