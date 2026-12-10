import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Award } from 'lucide-react';
import { useAuth } from '../../../auth/useAuth';
import { CLIENT_TYPES } from '../../../config/constants';
import { createClient, listClients, validateClient } from '../api';
import { normalizeError } from '../../../lib/api/errors';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { Badge } from '../../../components/ui/Badge';
import { Alert } from '../../../components/ui/Alert';
import { Modal } from '../../../components/ui/Modal';
import { MoneyText } from '../../../components/shared/MoneyText';
import { DataState } from '../../../components/shared/DataState';

const EMPTY_FORM = { nom: '', telephone: '', adresse: '', type: 'particulier' };

export function ClientsListPage() {
  const { activeAgenceId, can } = useAuth();
  const canEdit = can('clients.editer');

  const [clients, setClients] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setClients(await listClients({ search, agenceId: activeAgenceId }));
    } catch (err) {
      setError(normalizeError(err).message);
    } finally {
      setLoading(false);
    }
  }, [search, activeAgenceId]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleCreate(e) {
    e.preventDefault();
    const errs = validateClient(form);
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    try {
      await createClient({ ...form, agenceId: activeAgenceId });
      setFormOpen(false);
      setForm(EMPTY_FORM);
      setFeedback({ type: 'success', text: 'Client créé avec succès.' });
      await load();
    } catch (err) {
      const norm = normalizeError(err);
      setFieldErrors(norm.fieldErrors || {});
      setFeedback({ type: 'error', text: norm.message });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-brand-primary">
            Répertoire Clients
          </h1>
          <p className="text-sm text-slate-600">
            Particuliers, maçons et entrepreneurs BTP.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {can('clients.top10') && (
            <Link to="/clients/top">
              <Button variant="secondary" className="min-h-[44px]">
                <Award className="h-4 w-4 text-brand-accent" />
                <span>Top 10 Fidélité</span>
              </Button>
            </Link>
          )}
          {canEdit && (
            <Button variant="cta" onClick={() => setFormOpen(true)}>
              <Plus className="h-5 w-5" />
              <span>Nouveau client</span>
            </Button>
          )}
        </div>
      </div>

      {feedback && <Alert type={feedback.type}>{feedback.text}</Alert>}

      <div className="relative rounded-xl border-[1.5px] border-slate-300 bg-white p-4">
        <Input
          label="Rechercher un client"
          placeholder="Nom ou téléphone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
        />
        <Search className="pointer-events-none absolute left-7 top-[58px] h-4 w-4 text-slate-400" />
      </div>

      <DataState
        loading={loading}
        error={error}
        empty={clients.length === 0}
        onRetry={load}
        emptyTitle="Aucun client"
      >
        <div className="grid gap-3 md:grid-cols-2">
          {clients.map((c) => {
            const typeLabel =
              CLIENT_TYPES.find((t) => t.value === c.type)?.label || c.type;

            return (
              <div
                key={c.id}
                className="rounded-xl border-[1.5px] border-slate-300 bg-white p-4 shadow-card space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-base font-extrabold text-brand-primary">
                      {c.nom}
                    </h2>
                    <p className="text-xs text-slate-600">{c.telephone}</p>
                    {c.adresse && (
                      <p className="text-xs text-slate-500">{c.adresse}</p>
                    )}
                  </div>
                  <Badge tone="info">{typeLabel}</Badge>
                </div>

                <div className="flex items-center justify-between rounded-lg bg-surface-container-low px-3 py-2 text-sm">
                  <span className="text-slate-600">
                    Achats : <strong>{c.nbAchats}</strong>
                  </span>
                  <span>
                    Reste dû :{' '}
                    <MoneyText amount={c.resteDu} danger={c.resteDu > 0} />
                  </span>
                </div>

                <div className="flex gap-2">
                  <Link to={`/clients/${c.id}`} className="flex-1">
                    <Button variant="secondary" className="w-full min-h-[44px]">
                      Fiche 360°
                    </Button>
                  </Link>
                  <Link to={`/clients/${c.id}/dettes`} className="flex-1">
                    <Button
                      variant={c.resteDu > 0 ? 'danger' : 'primary'}
                      className="w-full min-h-[44px]"
                    >
                      Carnet de dettes
                    </Button>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </DataState>

      <Modal
        open={formOpen}
        title="Nouveau client"
        onClose={() => !submitting && setFormOpen(false)}
      >
        <form onSubmit={handleCreate} className="space-y-3.5">
          <Input
            label="Nom complet / Raison sociale"
            required
            value={form.nom}
            onChange={(e) => setForm({ ...form, nom: e.target.value })}
            error={fieldErrors.nom}
          />
          <Input
            label="Téléphone"
            required
            placeholder="+229 97..."
            value={form.telephone}
            onChange={(e) => setForm({ ...form, telephone: e.target.value })}
            error={fieldErrors.telephone}
          />
          <Select
            label="Profil client"
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
          >
            {CLIENT_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </Select>
          <Input
            label="Adresse / Chantier"
            value={form.adresse}
            onChange={(e) => setForm({ ...form, adresse: e.target.value })}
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
              Créer client
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
