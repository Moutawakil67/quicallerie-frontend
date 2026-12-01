import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, ClipboardList } from 'lucide-react';
import { createFournisseur, listFournisseurs } from '../api';
import { normalizeError } from '../../../lib/api/errors';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Alert } from '../../../components/ui/Alert';
import { Modal } from '../../../components/ui/Modal';
import { DataState } from '../../../components/shared/DataState';

const EMPTY = { nom: '', telephone: '', email: '', ville: '', produitsFournis: '' };

export function FournisseursListPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState(null);

  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setItems(await listFournisseurs());
    } catch (err) {
      setError(normalizeError(err).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleCreate(e) {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      await createFournisseur(form);
      setFormOpen(false);
      setForm(EMPTY);
      setFeedback({ type: 'success', text: 'Fournisseur ajouté.' });
      await load();
    } catch (err) {
      setFeedback({ type: 'error', text: normalizeError(err).message });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-brand-primary">
            Répertoire des Fournisseurs
          </h1>
          <p className="text-sm text-slate-600">
            Usines, importateurs et distributeurs BTP.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/fournisseurs/commandes">
            <Button variant="secondary" className="min-h-[44px]">
              <ClipboardList className="h-4 w-4" />
              <span>Commandes</span>
            </Button>
          </Link>
          <Button variant="cta" onClick={() => setFormOpen(true)}>
            <Plus className="h-5 w-5" />
            <span>Nouveau fournisseur</span>
          </Button>
        </div>
      </div>

      {feedback && <Alert type={feedback.type}>{feedback.text}</Alert>}

      <DataState
        loading={loading}
        error={error}
        empty={items.length === 0}
        onRetry={load}
        emptyTitle="Aucun fournisseur"
      >
        <div className="grid gap-3 md:grid-cols-2">
          {items.map((f) => (
            <div
              key={f.id}
              className="rounded-xl border-[1.5px] border-slate-300 bg-white p-4 shadow-card space-y-2"
            >
              <h2 className="text-base font-extrabold text-brand-primary">{f.nom}</h2>
              <p className="text-xs text-slate-600">
                {f.telephone} {f.email ? `• ${f.email}` : ''} {f.ville ? `• ${f.ville}` : ''}
              </p>
              {f.produitsFournis && (
                <p className="rounded-lg bg-surface-container-low px-2.5 py-1.5 text-xs font-medium text-brand-primary">
                  {f.produitsFournis}
                </p>
              )}
            </div>
          ))}
        </div>
      </DataState>

      <Modal
        open={formOpen}
        title="Nouveau fournisseur"
        onClose={() => !submitting && setFormOpen(false)}
      >
        <form onSubmit={handleCreate} className="space-y-3">
          <Input
            label="Raison sociale"
            required
            value={form.nom}
            onChange={(e) => setForm({ ...form, nom: e.target.value })}
          />
          <Input
            label="Téléphone"
            required
            value={form.telephone}
            onChange={(e) => setForm({ ...form, telephone: e.target.value })}
          />
          <Input
            label="Email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <Input
            label="Ville"
            value={form.ville}
            onChange={(e) => setForm({ ...form, ville: e.target.value })}
          />
          <Input
            label="Produits fournis"
            value={form.produitsFournis}
            onChange={(e) => setForm({ ...form, produitsFournis: e.target.value })}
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
    </div>
  );
}
