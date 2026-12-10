import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, Save } from 'lucide-react';
import { useAuth } from '../../../auth/useAuth';
import { listClients } from '../../clients/api';
import { listProduits } from '../../produits/api';
import { createDevis } from '../api';
import { normalizeError } from '../../../lib/api/errors';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { Alert } from '../../../components/ui/Alert';
import { MoneyText } from '../../../components/shared/MoneyText';
import { Spinner } from '../../../components/ui/Spinner';

export function DevisEditorPage() {
  const { activeAgenceId } = useAuth();
  const navigate = useNavigate();

  const [clients, setClients] = useState([]);
  const [produits, setProduits] = useState([]);
  const [loading, setLoading] = useState(true);

  const [clientId, setClientId] = useState('');
  const [dateValidite, setDateValidite] = useState('');
  const [selectedProdId, setSelectedProdId] = useState('');
  const [quantite, setQuantite] = useState('1');
  const [tarif, setTarif] = useState('gros');
  const [lignes, setLignes] = useState([]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [cls, prods] = await Promise.all([
          listClients({ withStats: false }),
          listProduits(),
        ]);
        setClients(cls);
        setProduits(prods);
        if (cls.length > 0) setClientId(String(cls[0].id));
        if (prods.length > 0) setSelectedProdId(String(prods[0].id));
      } catch (err) {
        setError(normalizeError(err).message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  function addLine() {
    const prod = produits.find((p) => p.id === Number(selectedProdId));
    const qte = Number(quantite || 1);
    if (!prod || qte <= 0) return;

    const pu = tarif === 'gros' ? prod.prixGros : prod.prixDetail;
    setLignes((prev) => [
      ...prev,
      {
        produitId: prod.id,
        nom: prod.nom,
        quantite: qte,
        tarif,
        prixUnitaire: pu,
        sousTotal: pu * qte,
      },
    ]);
  }

  const total = lignes.reduce((sum, l) => sum + l.sousTotal, 0);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await createDevis({
        agenceId: activeAgenceId,
        clientId,
        dateValidite,
        lignes,
      });
      navigate('/devis');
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
        <Link to="/devis">
          <Button variant="secondary" className="min-h-[44px]">
            <ArrowLeft className="h-4 w-4" />
            <span>Devis</span>
          </Button>
        </Link>
        <h1 className="text-2xl font-extrabold text-brand-primary">
          Éditeur de Devis (sans impact stock)
        </h1>
      </div>

      {error && <Alert type="error">{error}</Alert>}

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border-[1.5px] border-brand-primary bg-white p-5 shadow-card space-y-4"
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <Select
            label="Client"
            required
            value={clientId}
            onChange={(e) => setClientId(e.target.value)}
          >
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nom}
              </option>
            ))}
          </Select>
          <Input
            label="Date de validité"
            type="date"
            value={dateValidite}
            onChange={(e) => setDateValidite(e.target.value)}
          />
        </div>

        <div className="rounded-lg bg-surface-container-low p-3 space-y-3">
          <p className="text-xs font-bold uppercase text-slate-600">
            Ajouter une ligne
          </p>
          <div className="grid gap-2 sm:grid-cols-4">
            <div className="sm:col-span-2">
              <Select
                label="Produit"
                value={selectedProdId}
                onChange={(e) => setSelectedProdId(e.target.value)}
              >
                {produits.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nom}
                  </option>
                ))}
              </Select>
            </div>
            <Select
              label="Tarif"
              value={tarif}
              onChange={(e) => setTarif(e.target.value)}
            >
              <option value="gros">Gros</option>
              <option value="detail">Détail</option>
            </Select>
            <Input
              label="Qté"
              type="number"
              min="1"
              value={quantite}
              onChange={(e) => setQuantite(e.target.value)}
            />
          </div>
          <Button variant="secondary" onClick={addLine} className="min-h-[40px]">
            <Plus className="h-4 w-4" />
            <span>Ajouter au devis</span>
          </Button>
        </div>

        {lignes.length > 0 && (
          <div className="space-y-2">
            {lignes.map((l, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm"
              >
                <div>
                  <p className="font-bold">{l.nom}</p>
                  <p className="text-xs text-slate-600">
                    {l.quantite} × <MoneyText amount={l.prixUnitaire} /> ({l.tarif})
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <MoneyText amount={l.sousTotal} />
                  <button
                    type="button"
                    onClick={() =>
                      setLignes((prev) => prev.filter((_, i) => i !== idx))
                    }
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
          <span className="text-sm font-bold text-slate-600">Total devis</span>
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
          <span>Enregistrer le devis</span>
        </Button>
      </form>
    </div>
  );
}
