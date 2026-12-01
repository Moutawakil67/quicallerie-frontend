import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, ShoppingCart } from 'lucide-react';
import { useAuth } from '../../../auth/useAuth';
import { DEVIS_STATUTS } from '../../../config/constants';
import { convertirDevisEnVente, listDevis } from '../api';
import { formatDate } from '../../../lib/format';
import { normalizeError } from '../../../lib/api/errors';
import { Button } from '../../../components/ui/Button';
import { Badge } from '../../../components/ui/Badge';
import { Alert } from '../../../components/ui/Alert';
import { MoneyText } from '../../../components/shared/MoneyText';
import { DataState } from '../../../components/shared/DataState';

export function DevisListPage() {
  const { user, activeAgenceId, can } = useAuth();
  const navigate = useNavigate();

  const [devis, setDevis] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setDevis(await listDevis(activeAgenceId));
    } catch (err) {
      setError(normalizeError(err).message);
    } finally {
      setLoading(false);
    }
  }, [activeAgenceId]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleConvert(d) {
    setBusyId(d.id);
    setFeedback(null);
    try {
      const vente = await convertirDevisEnVente(d.id, {
        caissierId: user.id,
        caissierNom: user.nom,
      });
      setFeedback({
        type: 'success',
        text: `Devis ${d.numero} converti en vente ${vente.numero}.`,
      });
      await load();
      navigate(`/ventes/${vente.id}`);
    } catch (err) {
      setFeedback({ type: 'error', text: normalizeError(err).message });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-brand-primary">Devis</h1>
          <p className="text-sm text-slate-600">
            Chiffrages BTP sans impact stock (R18) convertibles en vente.
          </p>
        </div>
        {can('devis.gerer') && (
          <Link to="/devis/nouveau">
            <Button variant="cta">
              <Plus className="h-5 w-5" />
              <span>Nouveau devis</span>
            </Button>
          </Link>
        )}
      </div>

      {feedback && <Alert type={feedback.type}>{feedback.text}</Alert>}

      <DataState
        loading={loading}
        error={error}
        empty={devis.length === 0}
        onRetry={load}
        emptyTitle="Aucun devis"
      >
        <div className="space-y-3">
          {devis.map((d) => {
            const st = DEVIS_STATUTS[d.statut] || { label: d.statut, tone: 'neutral' };
            return (
              <div
                key={d.id}
                className="rounded-xl border-[1.5px] border-slate-300 bg-white p-4 shadow-card space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-extrabold text-brand-primary">
                        {d.numero}
                      </span>
                      <Badge tone={st.tone}>{st.label}</Badge>
                    </div>
                    <p className="mt-1 text-sm font-bold text-brand-primary">
                      {d.clientNom}
                    </p>
                    <p className="text-xs text-slate-600">
                      Valable jusqu&apos;au {formatDate(d.dateValidite)} • {d.lignes.length} article(s)
                    </p>
                  </div>
                  <MoneyText amount={d.total} className="text-lg" />
                </div>

                {d.statut === 'valide' && can('ventes.creer') && (
                  <Button
                    variant="primary"
                    loading={busyId === d.id}
                    onClick={() => handleConvert(d)}
                  >
                    <ShoppingCart className="h-4 w-4" />
                    <span>Convertir en vente</span>
                  </Button>
                )}
              </div>
            );
          })}
        </div>
      </DataState>
    </div>
  );
}
