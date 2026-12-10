import { useCallback, useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { useAuth } from '../../../auth/useAuth';
import { getParametres, updateParametres } from '../api';
import { normalizeError } from '../../../lib/api/errors';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Alert } from '../../../components/ui/Alert';
import { DataState } from '../../../components/shared/DataState';

export function ParametresPage() {
  const { refreshParametres } = useAuth();
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setForm(await getParametres());
    } catch (err) {
      setError(normalizeError(err).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      await updateParametres(form);
      await refreshParametres();
      setFeedback({
        type: 'success',
        text: 'Paramètres généraux enregistrés.',
      });
    } catch (err) {
      setFeedback({ type: 'error', text: normalizeError(err).message });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-brand-primary">
          Paramètres Généraux d&apos;Administration
        </h1>
        <p className="text-sm text-slate-600">
          Plafonds de remise par rôle, durée de réservation et identité fiscale DGI.
        </p>
      </div>

      {feedback && <Alert type={feedback.type}>{feedback.text}</Alert>}

      <DataState loading={loading} error={error} empty={!form} onRetry={load}>
        {form && (
          <form
            onSubmit={handleSubmit}
            className="rounded-xl border-[1.5px] border-brand-primary bg-white p-5 shadow-card space-y-4"
          >
            <Input
              label="Raison sociale"
              required
              value={form.nomEntreprise}
              onChange={(e) => setForm({ ...form, nomEntreprise: e.target.value })}
            />

            <div className="grid gap-3 sm:grid-cols-3">
              <Input
                label="IFU"
                value={form.ifu}
                onChange={(e) => setForm({ ...form, ifu: e.target.value })}
              />
              <Input
                label="RCCM"
                value={form.rccm}
                onChange={(e) => setForm({ ...form, rccm: e.target.value })}
              />
              <Input
                label="TVA DGI (%)"
                type="number"
                value={form.tvaTaux}
                onChange={(e) => setForm({ ...form, tvaTaux: e.target.value })}
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <Input
                label="Plafond Caissier (%)"
                type="number"
                value={form.plafondRemiseCaissier}
                onChange={(e) =>
                  setForm({ ...form, plafondRemiseCaissier: e.target.value })
                }
              />
              <Input
                label="Plafond Responsable (%)"
                type="number"
                value={form.plafondRemiseResponsable}
                onChange={(e) =>
                  setForm({ ...form, plafondRemiseResponsable: e.target.value })
                }
              />
              <Input
                label="Plafond Admin (%)"
                type="number"
                value={form.plafondRemiseAdmin}
                onChange={(e) =>
                  setForm({ ...form, plafondRemiseAdmin: e.target.value })
                }
              />
            </div>

            <Input
              label="Durée de réservation par défaut (jours)"
              type="number"
              min="1"
              value={form.dureeReservationJours}
              onChange={(e) =>
                setForm({ ...form, dureeReservationJours: e.target.value })
              }
            />

            <Button type="submit" variant="cta" loading={submitting}>
              <Save className="h-5 w-5" />
              <span>Enregistrer les paramètres</span>
            </Button>
          </form>
        )}
      </DataState>
    </div>
  );
}
