import { useCallback, useEffect, useState } from 'react';
import { ArrowDownCircle, ArrowUpCircle } from 'lucide-react';
import { useAuth } from '../../../auth/useAuth';
import { MOVEMENT_MOTIFS } from '../../../config/constants';
import { listProduits } from '../../produits/api';
import { createMouvement, listMouvements } from '../api';
import { formatDateTime } from '../../../lib/format';
import { normalizeError } from '../../../lib/api/errors';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { Alert } from '../../../components/ui/Alert';
import { Badge } from '../../../components/ui/Badge';
import { DataState } from '../../../components/shared/DataState';

export function MouvementsStockPage() {
  const { user, activeAgenceId } = useAuth();

  const [produits, setProduits] = useState([]);
  const [mouvements, setMouvements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [produitId, setProduitId] = useState('');
  const [motif, setMotif] = useState(MOVEMENT_MOTIFS[0].value);
  const [quantite, setQuantite] = useState('');
  const [note, setNote] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [prods, movs] = await Promise.all([
        listProduits(),
        listMouvements(activeAgenceId),
      ]);
      setProduits(prods);
      setMouvements(movs);
      if (prods.length > 0 && !produitId) {
        setProduitId(String(prods[0].id));
      }
    } catch (err) {
      setError(normalizeError(err).message);
    } finally {
      setLoading(false);
    }
  }, [activeAgenceId, produitId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const selectedProduct = produits.find((p) => p.id === Number(produitId));
  const currentStock = Number(selectedProduct?.stocks?.[activeAgenceId] ?? 0);

  async function handleSubmit(e) {
    e.preventDefault();
    setFeedback(null);
    setFieldErrors({});

    if (!produitId || Number(quantite) <= 0) {
      setFieldErrors({
        quantite: 'Veuillez saisir une quantité strictement positive.',
      });
      return;
    }

    setSubmitting(true);
    try {
      await createMouvement({
        produitId,
        agenceId: activeAgenceId,
        motif,
        quantite,
        note,
        auteur: user?.nom || 'Magasinier',
      });
      setFeedback({ type: 'success', text: 'Mouvement de stock enregistré.' });
      setQuantite('');
      setNote('');
      await loadData();
    } catch (err) {
      const norm = normalizeError(err);
      setFieldErrors(norm.fieldErrors || {});
      setFeedback({ type: 'error', text: norm.message });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-brand-primary">
          Mouvements de Stock
        </h1>
        <p className="text-sm text-slate-600">
          Déclaration des entrées et sorties (casse, vol, péremption, ajustement).
        </p>
      </div>

      {feedback && <Alert type={feedback.type}>{feedback.text}</Alert>}

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border-[1.5px] border-brand-primary bg-white p-5 shadow-card space-y-4"
      >
        <h2 className="text-base font-extrabold text-brand-primary">
          Nouveau mouvement
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Produit"
            required
            value={produitId}
            onChange={(e) => setProduitId(e.target.value)}
            error={fieldErrors.produitId}
          >
            {produits.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nom} (Dispo : {p.stocks?.[activeAgenceId] ?? 0} {p.unite})
              </option>
            ))}
          </Select>

          <Select
            label="Type et motif"
            required
            value={motif}
            onChange={(e) => setMotif(e.target.value)}
            error={fieldErrors.motif}
          >
            {MOVEMENT_MOTIFS.map((m) => (
              <option key={m.value} value={m.value}>
                [{m.type === 'entree' ? 'ENTRÉE' : 'SORTIE'}] {m.label}
              </option>
            ))}
          </Select>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label={`Quantité (Stock actuel : ${currentStock} ${selectedProduct?.unite || ''})`}
            type="number"
            min="1"
            required
            value={quantite}
            onChange={(e) => {
              setQuantite(e.target.value);
              setFieldErrors({});
            }}
            error={fieldErrors.quantite}
          />
          <Input
            label="Note / justificatif"
            placeholder="Ex: Bon de livraison quai n°12"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>

        <Button type="submit" variant="cta" loading={submitting} className="w-full sm:w-auto">
          Enregistrer le mouvement
        </Button>
      </form>

      <div className="space-y-3">
        <h2 className="text-lg font-extrabold text-brand-primary">
          Historique de l&apos;agence
        </h2>

        <DataState
          loading={loading}
          error={error}
          empty={mouvements.length === 0}
          onRetry={loadData}
          emptyTitle="Aucun mouvement"
        >
          <div className="space-y-2">
            {mouvements.map((m) => {
              const motifLabel =
                MOVEMENT_MOTIFS.find((item) => item.value === m.motif)?.label || m.motif;
              const isEntree = m.type === 'entree';

              return (
                <div
                  key={m.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-[1.5px] border-slate-300 bg-white p-3.5"
                >
                  <div className="flex items-start gap-3">
                    {isEntree ? (
                      <ArrowDownCircle className="mt-0.5 h-6 w-6 text-btp-success" />
                    ) : (
                      <ArrowUpCircle className="mt-0.5 h-6 w-6 text-btp-danger" />
                    )}
                    <div>
                      <p className="text-sm font-extrabold text-brand-primary">
                        {m.produitNom}
                      </p>
                      <p className="text-xs text-slate-600">
                        {motifLabel} {m.note ? `• ${m.note}` : ''}
                      </p>
                      <p className="text-xs text-slate-500">
                        Par {m.auteur} • {formatDateTime(m.createdAt)}
                      </p>
                    </div>
                  </div>
                  <Badge tone={isEntree ? 'success' : 'danger'}>
                    {isEntree ? `+${m.quantite}` : `-${m.quantite}`}
                  </Badge>
                </div>
              );
            })}
          </div>
        </DataState>
      </div>
    </div>
  );
}
