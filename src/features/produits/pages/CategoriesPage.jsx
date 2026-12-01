import { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import {
  createCategorie,
  deleteCategorie,
  listCategories,
  updateCategorie,
} from '../api';
import { validateCategorie } from '../schemas';
import { normalizeError } from '../../../lib/api/errors';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Alert } from '../../../components/ui/Alert';
import { Modal } from '../../../components/ui/Modal';
import { DataState } from '../../../components/shared/DataState';

export function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [nom, setNom] = useState('');
  const [description, setDescription] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setCategories(await listCategories());
    } catch (err) {
      setError(normalizeError(err).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  function openCreate() {
    setEditing(null);
    setNom('');
    setDescription('');
    setFieldErrors({});
    setFormOpen(true);
  }

  function openEdit(cat) {
    setEditing(cat);
    setNom(cat.nom);
    setDescription(cat.description || '');
    setFieldErrors({});
    setFormOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    const errors = validateCategorie({ nom });
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    try {
      if (editing) {
        await updateCategorie(editing.id, { nom, description });
        setFeedback({ type: 'success', text: 'Catégorie modifiée.' });
      } else {
        await createCategorie({ nom, description });
        setFeedback({ type: 'success', text: 'Catégorie ajoutée.' });
      }
      setFormOpen(false);
      await loadCategories();
    } catch (err) {
      const norm = normalizeError(err);
      setFieldErrors(norm.fieldErrors || {});
      setFeedback({ type: 'error', text: norm.message });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setFeedback(null);
    try {
      await deleteCategorie(deleteTarget.id);
      setFeedback({ type: 'success', text: `Catégorie "${deleteTarget.nom}" supprimée.` });
      setDeleteTarget(null);
      await loadCategories();
    } catch (err) {
      setFeedback({ type: 'error', text: normalizeError(err).message });
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-brand-primary">
            Gestion des Catégories
          </h1>
          <p className="text-sm text-slate-600">
            Organisation du catalogue de quincaillerie.
          </p>
        </div>
        <Button variant="cta" onClick={openCreate}>
          <Plus className="h-5 w-5" />
          <span>Nouvelle catégorie</span>
        </Button>
      </div>

      {feedback && <Alert type={feedback.type}>{feedback.text}</Alert>}

      <DataState
        loading={loading}
        error={error}
        empty={categories.length === 0}
        onRetry={loadCategories}
        emptyTitle="Aucune catégorie"
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="flex flex-col justify-between rounded-xl border-[1.5px] border-slate-300 bg-white p-4 shadow-card space-y-3"
            >
              <div>
                <h2 className="text-base font-extrabold text-brand-primary">
                  {cat.nom}
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  {cat.description || 'Aucune description'}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  className="flex-1 min-h-[44px]"
                  onClick={() => openEdit(cat)}
                >
                  <Pencil className="h-4 w-4" />
                  <span>Modifier</span>
                </Button>
                <Button
                  variant="danger"
                  className="min-h-[44px]"
                  aria-label={`Supprimer ${cat.nom}`}
                  onClick={() => setDeleteTarget(cat)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </DataState>

      <Modal
        open={formOpen}
        title={editing ? 'Modifier la catégorie' : 'Nouvelle catégorie'}
        onClose={() => !submitting && setFormOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Nom"
            required
            value={nom}
            onChange={(e) => {
              setNom(e.target.value);
              setFieldErrors({});
            }}
            error={fieldErrors.nom}
          />
          <Input
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <div className="flex justify-end gap-2">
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
        open={Boolean(deleteTarget)}
        title="Supprimer la catégorie"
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
            <Button
              variant="danger"
              loading={deleting}
              onClick={handleConfirmDelete}
            >
              Supprimer
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-700">
          Confirmer la suppression de <strong>{deleteTarget?.nom}</strong> ?
        </p>
      </Modal>
    </div>
  );
}
