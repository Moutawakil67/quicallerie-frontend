import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, ArrowRight } from 'lucide-react';
import { useAuth } from '../../../auth/useAuth';
import { getTransfert, validerTransfert } from '../api';
import { normalizeError } from '../../../lib/api/errors';
import { Button } from '../../../components/ui/Button';
import { Alert } from '../../../components/ui/Alert';
import { DataState } from '../../../components/shared/DataState';

export function TransfertValidationPage() {
  const { id } = useParams();
  const { user, activeAgenceId } = useAuth();
  const navigate = useNavigate();

  const [trf, setTrf] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setTrf(await getTransfert(id));
    } catch (err) {
      setError(normalizeError(err).message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleValidate() {
    setSubmitting(true);
    setSubmitError('');
    try {
      await validerTransfert(trf.id, {
        role: user.role,
        agenceId: activeAgenceId,
        auteur: user.nom,
      });
      navigate('/transferts');
    } catch (err) {
      setSubmitError(normalizeError(err).message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-lg space-y-5">
      <Link to="/transferts">
        <Button variant="secondary" className="min-h-[44px]">
          <ArrowLeft className="h-4 w-4" />
          <span>Transferts</span>
        </Button>
      </Link>

      <h1 className="text-2xl font-extrabold text-brand-primary">
        Validation Réception Transfert
      </h1>

      {submitError && <Alert type="error">{submitError}</Alert>}

      <DataState loading={loading} error={error} empty={!trf} onRetry={load}>
        {trf && (
          <div className="rounded-xl border-[1.5px] border-brand-primary bg-white p-5 shadow-card space-y-4">
            <div>
              <p className="font-mono text-sm font-extrabold text-slate-500">
                {trf.numero}
              </p>
              <h2 className="mt-1 text-xl font-extrabold text-brand-primary">
                {trf.produitNom}
              </h2>
              <p className="mt-1 text-base font-bold text-brand-accent">
                Quantité expédiée : {trf.quantite} unité(s)
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-lg bg-surface-container-low p-3 text-sm font-bold text-brand-primary">
              <span>{trf.agenceSourceNom}</span>
              <ArrowRight className="h-4 w-4 text-btp-info" />
              <span>{trf.agenceCibleNom}</span>
            </div>

            <Alert type="warning">
              La validation décrémente le stock source et incrémente le stock de{' '}
              <strong>{trf.agenceCibleNom}</strong> immédiatement (R14).
            </Alert>

            <Button
              variant="cta"
              loading={submitting}
              onClick={handleValidate}
              className="w-full"
            >
              <CheckCircle2 className="h-5 w-5" />
              <span>Confirmer l&apos;arrivée en quai</span>
            </Button>
          </div>
        )}
      </DataState>
    </div>
  );
}
