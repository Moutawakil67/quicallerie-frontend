import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, PackageCheck } from 'lucide-react';
import { useAuth } from '../../../auth/useAuth';
import { getCommande, receptionnerCommande } from '../api';
import { normalizeError } from '../../../lib/api/errors';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Alert } from '../../../components/ui/Alert';
import { DataState } from '../../../components/shared/DataState';

export function ReceptionCommandePage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [cmd, setCmd] = useState(null);
  const [quantities, setQuantities] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getCommande(id);
      setCmd(data);
      const init = {};
      for (const l of data.lignes) {
        init[l.produitId] = String(Math.max(0, l.quantiteCommandee - l.quantiteRecue));
      }
      setQuantities(init);
    } catch (err) {
      setError(normalizeError(err).message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitError('');
    setSubmitting(true);
    try {
      const receptions = Object.entries(quantities).map(([produitId, qte]) => ({
        produitId: Number(produitId),
        quantiteRecue: Number(qte || 0),
      }));
      await receptionnerCommande(cmd.id, {
        receptions,
        auteur: user?.nom || 'Magasinier',
      });
      navigate('/fournisseurs/commandes');
    } catch (err) {
      setSubmitError(normalizeError(err).message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <Link to="/fournisseurs/commandes">
        <Button variant="secondary" className="min-h-[44px]">
          <ArrowLeft className="h-4 w-4" />
          <span>Commandes</span>
        </Button>
      </Link>

      <h1 className="text-2xl font-extrabold text-brand-primary">
        Réception Quai — {cmd?.numero || ''}
      </h1>

      {submitError && <Alert type="error">{submitError}</Alert>}

      <DataState loading={loading} error={error} empty={!cmd} onRetry={load}>
        {cmd && (
          <form
            onSubmit={handleSubmit}
            className="rounded-xl border-[1.5px] border-brand-primary bg-white p-5 shadow-card space-y-4"
          >
            <Alert type="info">
              La validation incrémente immédiatement le stock du dépôt (R13).
            </Alert>

            {cmd.lignes.map((l) => {
              const restant = l.quantiteCommandee - l.quantiteRecue;
              return (
                <div
                  key={l.produitId}
                  className="rounded-lg border border-slate-200 bg-surface-container-low p-3 space-y-2"
                >
                  <p className="font-bold text-brand-primary">{l.nom}</p>
                  <p className="text-xs text-slate-600">
                    Commandé : {l.quantiteCommandee} • Déjà reçu : {l.quantiteRecue} •
                    Restant : <strong>{restant}</strong>
                  </p>
                  {restant > 0 && (
                    <Input
                      label="Quantité reçue à quai"
                      type="number"
                      min="0"
                      max={restant}
                      value={quantities[l.produitId] || '0'}
                      onChange={(e) =>
                        setQuantities((prev) => ({
                          ...prev,
                          [l.produitId]: e.target.value,
                        }))
                      }
                    />
                  )}
                </div>
              );
            })}

            <Button type="submit" variant="cta" loading={submitting} className="w-full">
              <PackageCheck className="h-5 w-5" />
              <span>Valider la réception et mettre à jour le stock</span>
            </Button>
          </form>
        )}
      </DataState>
    </div>
  );
}
