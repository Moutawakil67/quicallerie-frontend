import { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Power } from 'lucide-react';
import { useAuth } from '../../../auth/useAuth';
import {
  createAgence,
  desactiverAgence,
  getAgence,
  listAgences,
  toggleAgenceActif,
  updateAgence,
  validateAgence,
} from '../api';
import { normalizeError } from '../../../lib/api/errors';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Alert } from '../../../components/ui/Alert';
import { Modal } from '../../../components/ui/Modal';
import { StatusBadge } from '../../../components/shared/StatusBadge';
import { DataState } from '../../../components/shared/DataState';

const EMPTY = { nom: '', ville: '', adresse: '', telephone: '' };

export function AgencesPage() {
  const { refreshAgences } = useAuth();
  const [agences, setAgences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const [confirmTarget, setConfirmTarget] = useState(null);
  const [toggling, setToggling] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setAgences(await listAgences());
    } catch (err) {
      setError(normalizeError(err).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function openCreate() {
    setEditing(null);
    setForm(EMPTY);
    setFieldErrors({});
    setFormOpen(true);
  }

  async function openEdit(a) {
    setEditing(a);
    setForm({
      nom: a.nom || '',
      ville: a.ville || '',
      adresse: a.adresse || '',
      telephone: a.telephone || '',
    });
    setFieldErrors({});
    setFormOpen(true);
    try {
      const fresh = await getAgence(a.id);
      if (fresh) {
        setEditing(fresh);
        setForm({
          nom: fresh.nom || '',
          ville: fresh.ville || '',
          adresse: fresh.adresse || '',
          telephone: fresh.telephone || '',
        });
      }
    } catch {
      // Garde les données de la liste si la fiche détaillée échoue
    }
  }

  async function handleSave(e) {
    e.preventDefault();
    const validation = validateAgence(form);
    if (Object.keys(validation).length > 0) {
      setFieldErrors(validation);
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    setFieldErrors({});
    try {
      if (editing) {
        await updateAgence(editing.id, form);
        setFeedback({ type: 'success', text: 'Agence mise à jour.' });
      } else {
        await createAgence(form);
        setFeedback({ type: 'success', text: 'Nouvelle agence créée.' });
      }
      setFormOpen(false);
      await Promise.all([load(), refreshAgences()]);
    } catch (err) {
      const norm = normalizeError(err);
      setFieldErrors(norm.fieldErrors || {});
      setFeedback({ type: 'error', text: norm.message });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleConfirmToggle() {
    if (!confirmTarget) return;
    setToggling(true);
    setFeedback(null);
    try {
      const updated = confirmTarget.actif
        ? await desactiverAgence(confirmTarget.id)
        : await toggleAgenceActif(confirmTarget.id);
      const nom = updated?.nom || confirmTarget.nom;
      const isActif = updated?.actif ?? !confirmTarget.actif;
      setFeedback({
        type: 'success',
        text: `${nom} ${isActif ? 'réactivée' : 'désactivée'} (R8).`,
      });
      setConfirmTarget(null);
      await Promise.all([load(), refreshAgences()]);
    } catch (err) {
      setFeedback({ type: 'error', text: normalizeError(err).message });
      setConfirmTarget(null);
    } finally {
      setToggling(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-brand-primary">
            Réseau Multi-Agences
          </h1>
          <p className="text-sm text-slate-600">
            Dépôts et comptoirs de distribution (R8 : désactivation sans suppression).
          </p>
        </div>
        <Button variant="cta" onClick={openCreate}>
          <Plus className="h-5 w-5" />
          <span>Nouvelle agence</span>
        </Button>
      </div>

      {feedback && <Alert type={feedback.type}>{feedback.text}</Alert>}

      <DataState
        loading={loading}
        error={error}
        empty={agences.length === 0}
        onRetry={load}
        emptyTitle="Aucune agence"
      >
        <div className="grid gap-3 md:grid-cols-2">
          {agences.map((a) => (
            <div
              key={a.id}
              className="rounded-xl border-[1.5px] border-slate-300 bg-white p-4 shadow-card space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-base font-extrabold text-brand-primary">
                    {a.nom}
                  </h2>
                  <p className="text-xs text-slate-600">
                    {a.ville} {a.adresse ? `• ${a.adresse}` : ''}
                  </p>
                  {a.telephone && (
                    <p className="text-xs text-slate-500">{a.telephone}</p>
                  )}
                </div>
                <StatusBadge active={a.actif} />
              </div>

              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  className="flex-1 min-h-[44px]"
                  onClick={() => openEdit(a)}
                >
                  <Pencil className="h-4 w-4" />
                  <span>Modifier</span>
                </Button>
                <Button
                  variant={a.actif ? 'danger' : 'primary'}
                  className="min-h-[44px]"
                  onClick={() => setConfirmTarget(a)}
                >
                  <Power className="h-4 w-4" />
                  <span>{a.actif ? 'Désactiver' : 'Réactiver'}</span>
                </Button>
              </div>
            </div>
          ))}
        </div>
      </DataState>

      <Modal
        open={formOpen}
        title={editing ? "Modifier l'agence" : 'Nouvelle agence'}
        onClose={() => !submitting && setFormOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-3">
          <Input
            label="Nom du dépôt / agence"
            required
            value={form.nom}
            onChange={(e) => setForm({ ...form, nom: e.target.value })}
            error={fieldErrors.nom}
          />
          <Input
            label="Ville"
            required
            value={form.ville}
            onChange={(e) => setForm({ ...form, ville: e.target.value })}
            error={fieldErrors.ville}
          />
          <Input
            label="Adresse"
            value={form.adresse}
            onChange={(e) => setForm({ ...form, adresse: e.target.value })}
            error={fieldErrors.adresse}
          />
          <Input
            label="Téléphone comptoir"
            value={form.telephone}
            onChange={(e) => setForm({ ...form, telephone: e.target.value })}
            error={fieldErrors.telephone}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="secondary"
              disabled={submitting}
              onClick={() => setFormOpen(false)}
            >
              Annuler
            </Button>
            <Button type="submit" variant="cta" loading={submitting}>
              Enregistrer
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(confirmTarget)}
        title={confirmTarget?.actif ? "Désactiver l'agence" : "Réactiver l'agence"}
        onClose={() => !toggling && setConfirmTarget(null)}
        footer={
          <>
            <Button
              variant="secondary"
              disabled={toggling}
              onClick={() => setConfirmTarget(null)}
            >
              Annuler
            </Button>
            <Button
              variant={confirmTarget?.actif ? 'danger' : 'primary'}
              loading={toggling}
              onClick={handleConfirmToggle}
            >
              Confirmer
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-700">
          Confirmer le changement de statut pour <strong>{confirmTarget?.nom}</strong> ?
        </p>
      </Modal>
    </div>
  );
}
