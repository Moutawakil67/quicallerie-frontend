import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, Save } from 'lucide-react';
import { useAuth } from '../../../auth/useAuth';
import { listProduits } from '../../produits/api';
import { createCommande, listFournisseurs } from '../api';
import { normalizeError } from '../../../lib/api/errors';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { Alert } from '../../../components/ui/Alert';
import { MoneyText } from '../../../components/shared/MoneyText';
import { Spinner } from '../../../components/ui/Spinner';

export function CommandeFormPage() {
  const { activeAgenceId } = useAuth();
  const navigate = useNavigate();

  const [fournisseurs, setFournisseurs] = useState([]);
  const [produits, setProduits] = useState([]);
  const [loading, setLoading] = useState(true);

  const [fournisseurId, setFournisseurId] = useState('');
  const [produitId, setProduitId] = useState('');
  const [quantite, setQuantite] = useState('20');
  const [prixAchat, setPrixAchat] = useState('');
  const [lignes, setLignes] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [fs, prods] = await Promise.all([listFournisseurs(), listProduits()]);
        setFournisseurs(fs);
        setProduits(prods);
        if (fs.length > 0) setFournisseurId(String(fs[0].id));
        if (prods.length > 0) {
          setProduitId(String(prods[0].id));
          setPrixAchat(String(prods[0].prixGros));
        }
      } catch (err) {
        setError(normalizeError(err).message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  function handleSelectProduit(id) {
    setProduitId(id);
    const prod = produits.find((p) => p.id === Number(id));
    if (prod) setPrixAchat(String(prod.prixGros));
  }

  function addLine() {
    const prod = produits.find((p) => p.id === Number(produitId));
    const qte = Number(quantite || 1);
    const prix = Number(prixAchat || prod?.prixGros || 0);
    if (!prod || qte <= 0) return;
    setLignes((prev) => [
      ...prev,
      {
        produitId: prod.id,
        nom: prod.nom,
        quantiteCommandee: qte,
        prixAchat: prix,
      },
    ]);
  }

  const total = lignes.reduce(
    (sum, l) => sum + l.quantiteCommandee * l.prixAchat,
    0
  );

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await createCommande({ agenceId: activeAgenceId, fournisseurId, lignes });
      navigate('/fournisseurs/commandes');
    } catch (err) {
      setError(normalizeError(err).message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <Spinner />;

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="flex items-center gap-3">
        <Link to="/fournisseurs/commandes">
          <Button variant="secondary" className="min-h-[44px]">
            <ArrowLeft className="h-4 w-4" />
            <span>Commandes</span>
          </Button>
        </Link>
        <h1 className="text-2xl font-extrabold text-brand-primary">
          Nouveau Bon de Commande
        </h1>
      </div>

      {error && <Alert type="error">{error}</Alert>}

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border-[1.5px] border-brand-primary bg-white p-5 shadow-card space-y-4"
      >
        <Select
          label="Fournisseur"
          required
          value={fournisseurId}
          onChange={(e) => setFournisseurId(e.target.value)}
        >
          {fournisseurs.map((f) => (
            <option key={f.id} value={f.id}>
              {f.nom}
            </option>
          ))}
        </Select>

        <div className="rounded-lg bg-surface-container-low p-3 space-y-3">
          <div className="grid gap-2 sm:grid-cols-3">
            <Select
              label="Produit"
              value={produitId}
              onChange={(e) => handleSelectProduit(e.target.value)}
            >
              {produits.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nom}
                </option>
              ))}
            </Select>
            <Input
              label="Quantité"
              type="number"
              min="1"
              value={quantite}
              onChange={(e) => setQuantite(e.target.value)}
            />
            <Input
              label="Prix achat (FCFA)"
              type="number"
              min="1"
              value={prixAchat}
              onChange={(e) => setPrixAchat(e.target.value)}
            />
          </div>
          <Button variant="secondary" onClick={addLine} className="min-h-[40px]">
            <Plus className="h-4 w-4" />
            <span>Ajouter ligne</span>
          </Button>
        </div>

        {lignes.length > 0 && (
          <div className="space-y-2">
            {lignes.map((l, i) => (
              <div
                key={i}
                className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm"
              >
                <div>
                  <p className="font-bold">{l.nom}</p>
                  <p className="text-xs text-slate-600">
                    {l.quantiteCommandee} × <MoneyText amount={l.prixAchat} />
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <MoneyText amount={l.quantiteCommandee * l.prixAchat} />
                  <button
                    type="button"
                    onClick={() => setLignes((prev) => prev.filter((_, idx) => idx !== i))}
                    className="text-btp-danger"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between border-t border-slate-200 pt-3">
          <span className="text-sm font-bold text-slate-600">Total commande</span>
          <MoneyText amount={total} className="text-2xl" />
        </div>

        <Button
          type="submit"
          variant="cta"
          disabled={lignes.length === 0}
          loading={submitting}
          className="w-full"
        >
          <Save className="h-5 w-5" />
          <span>Créer le bon de commande</span>
        </Button>
      </form>
    </div>
  );
}
