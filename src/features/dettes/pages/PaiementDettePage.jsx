import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../../auth/useAuth';
import { getVente } from '../../ventes/api';
import { enregistrerPaiementDette } from '../../clients/api';
import { normalizeError } from '../../../lib/api/errors';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { Alert } from '../../../components/ui/Alert';
import { MoneyText } from '../../../components/shared/MoneyText';
import { DataState } from '../../../components/shared/DataState';

export function PaiementDettePage() {
  const { venteId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [vente, setVente] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [montant, setMontant] = useState('');
  const [mode, setMode] = useState('especes');
  const [reference, setReference] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [success, setSuccess] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const v = await getVente(venteId);
      setVente(v);
      setMontant(String(v.soldeRestant || 0));
    } catch (err) {
      setError(normalizeError(err).message);
    } finally {
      setLoading(false);
    }
  }, [venteId]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitError('');
    setFieldErrors({});
    setSuccess('');

    const val = Number(montant);
    if (!Number.isFinite(val) || val <= 0) {
      setFieldErrors({ montant: 'Montant invalide.' });
      return;
    }
    if (vente && val > vente.soldeRestant) {
      setFieldErrors({
        montant: `Le montant ne peut pas dépasser le reste dû (${vente.soldeRestant} FCFA) (R11).`,
      });
      return;
    }

    const clientId = vente?.clientId;
    setSubmitting(true);
    try {
      const updated = await enregistrerPaiementDette({
        venteId,
        montant: val,
        mode,
        reference,
        auteur: user?.nom || 'Caissier',
      });
      setVente((prev) =>
        prev
          ? {
              ...prev,
              montantPaye: updated?.montantPaye ?? Number(prev.montantPaye || 0) + val,
              soldeRestant:
                updated?.soldeRestant ?? Math.max(0, Number(prev.soldeRestant || 0) - val),
            }
          : prev
      );
      setSuccess('Paiement enregistré et reste dû mis à jour.');
      const targetClientId = updated?.clientId ?? clientId;
      setTimeout(
        () => navigate(targetClientId ? `/clients/${targetClientId}/dettes` : `/ventes/${venteId}`),
        500
      );
    } catch (err) {
      const norm = normalizeError(err);
      setSubmitError(norm.message);
      setFieldErrors(norm.fieldErrors || {});
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-lg space-y-5">
      {vente?.clientId && (
        <Link to={`/clients/${vente.clientId}/dettes`}>
          <Button variant="secondary" className="min-h-[44px]">
            <ArrowLeft className="h-4 w-4" />
            <span>Retour au carnet</span>
          </Button>
        </Link>
      )}

      <h1 className="text-2xl font-extrabold text-brand-primary">
        Enregistrer un Paiement de Dette
      </h1>

      {submitError && <Alert type="error">{submitError}</Alert>}
      {success && <Alert type="success">{success}</Alert>}

      <DataState loading={loading} error={error} empty={!vente} onRetry={load}>
        {vente && (
          <form
            onSubmit={handleSubmit}
            className="rounded-xl border-[1.5px] border-brand-primary bg-white p-5 shadow-card space-y-4"
          >
            <div className="rounded-lg bg-btp-danger-light/40 p-3 flex items-center justify-between">
              <div>
                <p className="font-mono text-sm font-bold">{vente.numero}</p>
                <p className="text-xs text-slate-600">{vente.clientNom}</p>
              </div>
              <div className="text-right">
                <p className="text-xs font-bold text-btp-danger-dark">Reste dû</p>
                <MoneyText amount={vente.soldeRestant} danger className="text-xl" />
              </div>
            </div>

            <Input
              label="Montant encaissé (FCFA)"
              type="number"
              min="1"
              max={vente.soldeRestant}
              required
              value={montant}
              onChange={(e) => {
                setMontant(e.target.value);
                setFieldErrors({});
              }}
              error={fieldErrors.montant}
            />

            <Select
              label="Mode de paiement"
              value={mode}
              onChange={(e) => setMode(e.target.value)}
            >
              <option value="especes">Espèces (FCFA)</option>
              <option value="momo">Mobile Money</option>
            </Select>

            {mode === 'momo' && (
              <Input
                label="Référence Mobile Money"
                required
                placeholder="Ex: MOMO-55412"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                error={fieldErrors.reference}
              />
            )}

            <Button type="submit" variant="cta" loading={submitting} className="w-full">
              <CheckCircle2 className="h-5 w-5" />
              <span>Valider le paiement</span>
            </Button>
          </form>
        )}
      </DataState>
    </div>
  );
}
