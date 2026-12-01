import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Pencil, Power, ArrowLeftRight } from 'lucide-react';
import { useAuth } from '../../../auth/useAuth';
import { listCategories, listProduits, toggleProduitActif } from '../api';
import { normalizeError } from '../../../lib/api/errors';
import { DEFAULT_AGENCIES } from '../../../config/constants';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { Alert } from '../../../components/ui/Alert';
import { Modal } from '../../../components/ui/Modal';
import { MoneyText } from '../../../components/shared/MoneyText';
import { StockBadge } from '../../../components/shared/StockBadge';
import { StatusBadge } from '../../../components/shared/StatusBadge';
import { DataState } from '../../../components/shared/DataState';

export function ProduitsListPage() {
  const { activeAgenceId, can } = useAuth();
  const canEdit = can('produits.editer');
  const canMove = can('stock.mouvement');

  const [produits, setProduits] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [categorieId, setCategorieId] = useState('');
  const [showInactive, setShowInactive] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState(null);

  const [confirmTarget, setConfirmTarget] = useState(null);
  const [toggling, setToggling] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [prods, cats] = await Promise.all([
        listProduits({ search, categorieId, includeInactive: showInactive }),
        listCategories(),
      ]);
      setProduits(prods);
      setCategories(cats);
    } catch (err) {
      setError(normalizeError(err).message);
    } finally {
      setLoading(false);
    }
  }, [search, categorieId, showInactive]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleConfirmToggle() {
    if (!confirmTarget) return;
    setToggling(true);
    setFeedback(null);
    try {
      const updated = await toggleProduitActif(confirmTarget.id);
      setFeedback({
        type: 'success',
        text: `${updated.nom} a été ${updated.actif ? 'réactivé' : 'désactivé'}.`,
      });
      setConfirmTarget(null);
      await loadData();
    } catch (err) {
      setFeedback({ type: 'error', text: normalizeError(err).message });
      setConfirmTarget(null);
    } finally {
      setToggling(false);
    }
  }

  function findOtherAgencyWithStock(produit) {
    const other = DEFAULT_AGENCIES.find(
      (a) => a.id !== activeAgenceId && Number(produit.stocks?.[a.id] ?? 0) > 0
    );
    return other ? `${other.nom} (${produit.stocks[other.id]} ${produit.unite})` : null;
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-brand-primary">
            Catalogue &amp; Stocks
          </h1>
          <p className="text-sm text-slate-600">
            Prix détail/gros et disponibilité en temps réel.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {canMove && (
            <Link to="/stock/mouvements">
              <Button variant="secondary">
                <ArrowLeftRight className="h-4 w-4" />
                <span>Mouvement stock</span>
              </Button>
            </Link>
          )}
          {canEdit && (
            <Link to="/produits/nouveau">
              <Button variant="cta">
                <Plus className="h-5 w-5" />
                <span>Nouveau produit</span>
              </Button>
            </Link>
          )}
        </div>
      </div>

      {feedback && (
        <Alert type={feedback.type}>{feedback.text}</Alert>
      )}

      {/* Filtres */}
      <div className="grid gap-3 rounded-xl border-[1.5px] border-slate-300 bg-white p-4 sm:grid-cols-3">
        <div className="relative">
          <Input
            label="Rechercher"
            placeholder="Nom ou référence..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
          <Search className="pointer-events-none absolute left-3 top-[42px] h-4 w-4 text-slate-400" />
        </div>

        <Select
          label="Catégorie"
          value={categorieId}
          onChange={(e) => setCategorieId(e.target.value)}
        >
          <option value="">Toutes les catégories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.nom}
            </option>
          ))}
        </Select>

        {canEdit && (
          <div className="flex items-end pb-2">
            <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-sm font-semibold text-brand-primary">
              <input
                type="checkbox"
                checked={showInactive}
                onChange={(e) => setShowInactive(e.target.checked)}
                className="h-5 w-5 accent-brand-accent"
              />
              <span>Afficher les produits désactivés</span>
            </label>
          </div>
        )}
      </div>

      <DataState
        loading={loading}
        error={error}
        empty={produits.length === 0}
        onRetry={loadData}
        emptyTitle="Aucun produit"
        emptyDescription="Aucun article ne correspond à votre recherche."
      >
        <div className="grid gap-3 md:grid-cols-2">
          {produits.map((p) => {
            const qte = Number(p.stocks?.[activeAgenceId] ?? 0);
            const fallbackAgence = qte <= 0 ? findOtherAgencyWithStock(p) : null;

            return (
              <div
                key={p.id}
                className={`rounded-xl border-[1.5px] bg-white p-4 shadow-card space-y-3 ${
                  !p.actif ? 'border-slate-300 opacity-75' : 'border-slate-300'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-surface-container px-2 py-0.5 font-mono text-xs font-bold text-brand-primary">
                        {p.reference}
                      </span>
                      <span className="text-xs font-semibold text-btp-info">
                        {p.categorieNom}
                      </span>
                      {!p.actif && <StatusBadge active={false} />}
                    </div>
                    <h2 className="mt-1 text-base font-extrabold text-brand-primary">
                      {p.nom}
                    </h2>
                  </div>

                  <StockBadge
                    quantity={qte}
                    minimum={p.stockMinimum}
                    unite={p.unite}
                  />
                </div>

                {fallbackAgence && (
                  <p className="rounded-lg bg-btp-info-light px-2.5 py-1.5 text-xs font-bold text-btp-info">
                    Rupture locale — Disponible à {fallbackAgence}
                  </p>
                )}

                <div className="grid grid-cols-2 gap-2 rounded-lg bg-surface-container-low p-2.5 text-sm">
                  <div>
                    <p className="text-xs text-slate-600">Prix détail</p>
                    <MoneyText amount={p.prixDetail} />
                  </div>
                  <div>
                    <p className="text-xs text-slate-600">Prix gros</p>
                    <MoneyText amount={p.prixGros} />
                  </div>
                </div>

                {canEdit && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    <Link to={`/produits/${p.id}/modifier`} className="flex-1">
                      <Button variant="secondary" className="w-full min-h-[44px]">
                        <Pencil className="h-4 w-4" />
                        <span>Modifier</span>
                      </Button>
                    </Link>
                    <Button
                      variant={p.actif ? 'danger' : 'primary'}
                      onClick={() => setConfirmTarget(p)}
                      className="min-h-[44px]"
                    >
                      <Power className="h-4 w-4" />
                      <span>{p.actif ? 'Désactiver' : 'Réactiver'}</span>
                    </Button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </DataState>

      <Modal
        open={Boolean(confirmTarget)}
        title={confirmTarget?.actif ? 'Désactiver le produit' : 'Réactiver le produit'}
        onClose={() => !toggling && setConfirmTarget(null)}
        footer={
          <>
            <Button
              variant="secondary"
              disabled={toggling}
              onClick={() => setConfirmTarget(null)}
            >
              Annuler
            </Button>
            <Button
              variant={confirmTarget?.actif ? 'danger' : 'primary'}
              loading={toggling}
              onClick={handleConfirmToggle}
            >
              Confirmer
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-700">
          Voulez-vous vraiment{' '}
          <strong>{confirmTarget?.actif ? 'désactiver' : 'réactiver'}</strong>{' '}
          le produit <strong>{confirmTarget?.nom}</strong> ? (R8 : aucune
          suppression définitive).
        </p>
      </Modal>
    </div>
  );
}
