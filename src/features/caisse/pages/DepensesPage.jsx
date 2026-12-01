import { useCallback, useEffect, useState } from 'react';
import { Trash2, Plus } from 'lucide-react';
import { useAuth } from '../../../auth/useAuth';
import { DEPENSE_CATEGORIES } from '../../../config/constants';
import { createDepense, deleteDepense, listDepenses } from '../api';
import { formatDate } from '../../../lib/format';
import { normalizeError } from '../../../lib/api/errors';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { Alert } from '../../../components/ui/Alert';
import { Modal } from '../../../components/ui/Modal';
import { MoneyText } from '../../../components/shared/MoneyText';
import { DataState } from '../../../components/shared/DataState';

export function DepensesPage() {
  const { user, activeAgenceId, activeAgence } = useAuth();
  const [depenses, setDepenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [categorie, setCategorie] = useState(DEPENSE_CATEGORIES[0].value);
  const [libelle, setLibelle] = useState('');
  const [montant, setMontant] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setDepenses(await listDepenses(activeAgenceId));
    } catch (err) {
      setError(normalizeError(err).message);
    } finally {
      setLoading(false);
    }
  }, [activeAgenceId]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      await createDepense({
        agenceId: activeAgenceId,
        categorie,
        libelle,
        montant,
        auteur: user?.nom || 'Caissier',
      });
      setLibelle('');
      setMontant('');
      setFeedback({ type: 'success', text: 'Dépense enregistrée.' });
      await load();
    } catch (err) {
      setFeedback({ type: 'error', text: normalizeError(err).message });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteDepense(deleteTarget.id);
      setDeleteTarget(null);
      setFeedback({ type: 'success', text: 'Dépense supprimée.' });
      await load();
    } catch (err) {
      setFeedback({ type: 'error', text: normalizeError(err).message });
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-brand-primary">
          Registre des Dépenses de Caisse
        </h1>
        <p className="text-sm text-slate-600">{activeAgence?.nom}</p>
      </div>

      {feedback && <Alert type={feedback.type}>{feedback.text}</Alert>}

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border-[1.5px] border-brand-primary bg-white p-5 shadow-card space-y-4"
      >
        <div className="grid gap-3 sm:grid-cols-3">
          <Select
            label="Catégorie"
            value={categorie}
            onChange={(e) => setCategorie(e.target.value)}
          >
            {DEPENSE_CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </Select>
          <Input
            label="Libellé"
            required
            placeholder="Ex: Carburant livraison"
            value={libelle}
            onChange={(e) => setLibelle(e.target.value)}
          />
          <Input
            label="Montant (FCFA)"
            type="number"
            min="1"
            required
            value={montant}
            onChange={(e) => setMontant(e.target.value)}
          />
        </div>
        <Button type="submit" variant="cta" loading={submitting}>
          <Plus className="h-5 w-5" />
          <span>Enregistrer la dépense</span>
        </Button>
      </form>

      <DataState
        loading={loading}
        error={error}
        empty={depenses.length === 0}
        onRetry={load}
        emptyTitle="Aucune dépense"
      >
        <div className="space-y-2.5">
          {depenses.map((d) => {
            const catLabel =
              DEPENSE_CATEGORIES.find((c) => c.value === d.categorie)?.label ||
              d.categorie;
            return (
              <div
                key={d.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-300 bg-white p-4"
              >
                <div>
                  <p className="text-base font-extrabold text-brand-primary">
                    {d.libelle}
                  </p>
                  <p className="text-xs text-slate-600">
                    {catLabel} • {formatDate(d.date)} • {d.auteur}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <MoneyText amount={d.montant} danger className="text-lg" />
                  <Button
                    variant="danger"
                    className="min-h-[40px]"
                    aria-label="Supprimer dépense"
                    onClick={() => setDeleteTarget(d)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </DataState>

      <Modal
        open={Boolean(deleteTarget)}
        title="Supprimer la dépense"
        onClose={() => !deleting && setDeleteTarget(null)}
        footer={
          <>
            <Button
              variant="secondary"
              disabled={deleting}
              onClick={() => setDeleteTarget(null)}
            >
              Annuler
            </Button>
            <Button variant="danger" loading={deleting} onClick={handleConfirmDelete}>
              Supprimer
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-700">
          Supprimer <strong>{deleteTarget?.libelle}</strong> ?
        </p>
      </Modal>
    </div>
  );
}
