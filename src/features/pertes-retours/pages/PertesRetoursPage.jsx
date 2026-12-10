import { useCallback, useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { useAuth } from '../../../auth/useAuth';
import { PERTE_RETOUR_TYPES } from '../../../config/constants';
import { listProduits } from '../../produits/api';
import { createPerteRetour, listPertesRetours } from '../api';
import { formatDateTime } from '../../../lib/format';
import { normalizeError } from '../../../lib/api/errors';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { Badge } from '../../../components/ui/Badge';
import { Alert } from '../../../components/ui/Alert';
import { DataState } from '../../../components/shared/DataState';

export function PertesRetoursPage() {
  const { user, activeAgenceId } = useAuth();
  const [items, setItems] = useState([]);
  const [produits, setProduits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [type, setType] = useState(PERTE_RETOUR_TYPES[0].value);
  const [produitId, setProduitId] = useState('');
  const [quantite, setQuantite] = useState('1');
  const [motif, setMotif] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [list, prods] = await Promise.all([
        listPertesRetours(activeAgenceId),
        listProduits(),
      ]);
      setItems(list);
      setProduits(prods);
      if (prods.length > 0 && !produitId) setProduitId(String(prods[0].id));
    } catch (err) {
      setError(normalizeError(err).message);
    } finally {
      setLoading(false);
    }
  }, [activeAgenceId, produitId]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      await createPerteRetour({
        agenceId: activeAgenceId,
        type,
        produitId,
        quantite,
        motif,
        auteur: user?.nom || 'Agent',
      });
      setFeedback({ type: 'success', text: 'Déclaration enregistrée et stock ajusté.' });
      setMotif('');
      setQuantite('1');
      await load();
    } catch (err) {
      setFeedback({ type: 'error', text: normalizeError(err).message });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-brand-primary">
          Pertes &amp; Retours Matériaux
        </h1>
        <p className="text-sm text-slate-600">
          Avaries chantier, retours clients (+) et renvois usine (-).
        </p>
      </div>

      {feedback && <Alert type={feedback.type}>{feedback.text}</Alert>}

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border-[1.5px] border-brand-primary bg-white p-5 shadow-card space-y-4"
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <Select
            label="Type d'opération"
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            {PERTE_RETOUR_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </Select>

          <Select
            label="Produit"
            value={produitId}
            onChange={(e) => setProduitId(e.target.value)}
          >
            {produits.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nom} (Stock : {p.stocks?.[activeAgenceId] ?? 0})
              </option>
            ))}
          </Select>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            label="Quantité"
            type="number"
            min="1"
            required
            value={quantite}
            onChange={(e) => setQuantite(e.target.value)}
          />
          <Input
            label="Motif détaillé"
            required
            placeholder="Ex: Sacs percés, retour client défaut..."
            value={motif}
            onChange={(e) => setMotif(e.target.value)}
          />
        </div>

        <Button type="submit" variant="cta" loading={submitting}>
          <RotateCcw className="h-4 w-4" />
          <span>Enregistrer</span>
        </Button>
      </form>

      <DataState
        loading={loading}
        error={error}
        empty={items.length === 0}
        onRetry={load}
        emptyTitle="Aucune perte ou retour"
      >
        <div className="space-y-2.5">
          {items.map((item) => {
            const typeInfo = PERTE_RETOUR_TYPES.find((t) => t.value === item.type);
            const isEntree = (typeInfo?.impact ?? -1) > 0;
            return (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-300 bg-white p-3.5"
              >
                <div>
                  <p className="text-sm font-extrabold text-brand-primary">
                    {item.produitNom}
                  </p>
                  <p className="text-xs text-slate-600">
                    {typeInfo?.label || item.type} • {item.motif}
                  </p>
                  <p className="text-xs text-slate-500">
                    Par {item.auteur} • {formatDateTime(item.createdAt)}
                  </p>
                </div>
                <Badge tone={isEntree ? 'success' : 'danger'}>
                  {isEntree ? `+${item.quantite}` : `-${item.quantite}`}
                </Badge>
              </div>
            );
          })}
        </div>
      </DataState>
    </div>
  );
}
