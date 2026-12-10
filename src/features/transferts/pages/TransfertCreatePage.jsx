import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Send } from 'lucide-react';
import { useAuth } from '../../../auth/useAuth';
import { ROLES } from '../../../config/constants';
import { listAgences } from '../../admin/api';
import { listProduits } from '../../produits/api';
import { createTransfert } from '../api';
import { normalizeError } from '../../../lib/api/errors';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { Alert } from '../../../components/ui/Alert';
import { Spinner } from '../../../components/ui/Spinner';

export function TransfertCreatePage() {
  const { user, activeAgenceId } = useAuth();
  const navigate = useNavigate();

  const [agences, setAgences] = useState([]);
  const [produits, setProduits] = useState([]);
  const [loading, setLoading] = useState(true);

  const [sourceId, setSourceId] = useState(activeAgenceId ? String(activeAgenceId) : '');
  const [cibleId, setCibleId] = useState('');
  const [produitId, setProduitId] = useState('');
  const [quantite, setQuantite] = useState('10');
  const [chauffeur, setChauffeur] = useState('');
  const [immatriculation, setImmatriculation] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [allAgences, prods] = await Promise.all([
          listAgences(),
          listProduits(),
        ]);
        const activeAg = allAgences.filter((a) => a.actif);
        setAgences(activeAg);
        setProduits(prods);

        const defaultSrc =
          activeAg.find((a) => a.id === Number(activeAgenceId)) || activeAg[0];
        const srcVal = defaultSrc ? String(defaultSrc.id) : '';
        setSourceId(srcVal);

        const other = activeAg.find((a) => String(a.id) !== srcVal) || activeAg[0];
        if (other && String(other.id) !== srcVal) {
          setCibleId(String(other.id));
        } else {
          setCibleId('');
        }
        if (prods.length > 0) setProduitId(String(prods[0].id));
      } catch (err) {
        setError(normalizeError(err).message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [activeAgenceId]);

  const selectedProduct = produits.find((p) => p.id === Number(produitId));
  const stockDispo = Number(selectedProduct?.stocks?.[Number(sourceId)] ?? 0);

  function handleSourceChange(nextSourceId) {
    setSourceId(nextSourceId);
    if (nextSourceId === cibleId) {
      const other = agences.find((a) => String(a.id) !== nextSourceId);
      setCibleId(other ? String(other.id) : '');
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await createTransfert({
        agenceSourceId: sourceId,
        agenceCibleId: cibleId,
        produitId,
        quantite,
        chauffeur,
        immatriculation,
        auteur: user?.nom || 'Magasinier',
      });
      navigate('/transferts');
    } catch (err) {
      setError(normalizeError(err).message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <Spinner />;

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <div className="flex items-center gap-3">
        <Link to="/transferts">
          <Button variant="secondary" className="min-h-[44px]">
            <ArrowLeft className="h-4 w-4" />
            <span>Transferts</span>
          </Button>
        </Link>
        <h1 className="text-2xl font-extrabold text-brand-primary">
          Bon de Transfert Inter-Agences
        </h1>
      </div>

      {error && <Alert type="error">{error}</Alert>}

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border-[1.5px] border-brand-primary bg-white p-5 shadow-card space-y-4"
      >
        <Alert type="info">
          Le stock source ne baissera qu&apos;à la validation par le dépôt
          destinataire (R14).
        </Alert>

        <div className="grid gap-3 sm:grid-cols-2">
          <Select
            label="Agence source"
            disabled={user?.role !== ROLES.ADMIN}
            value={sourceId}
            onChange={(e) => handleSourceChange(e.target.value)}
          >
            {agences.map((a) => (
              <option key={a.id} value={a.id}>
                {a.nom}
              </option>
            ))}
          </Select>

          <Select
            label="Agence destinataire"
            required
            value={cibleId}
            onChange={(e) => setCibleId(e.target.value)}
          >
            <option value="">Sélectionner une agence...</option>
            {agences
              .filter((a) => a.id !== Number(sourceId))
              .map((a) => (
                <option key={a.id} value={a.id}>
                  {a.nom}
                </option>
              ))}
          </Select>
        </div>

        <Select
          label="Produit"
          required
          value={produitId}
          onChange={(e) => setProduitId(e.target.value)}
        >
          {produits.map((p) => (
            <option key={p.id} value={p.id}>
              {p.nom}
            </option>
          ))}
        </Select>

        <Input
          label={`Quantité à expédier (Dispo source : ${stockDispo})`}
          type="number"
          min="1"
          max={Math.max(1, stockDispo)}
          required
          value={quantite}
          onChange={(e) => setQuantite(e.target.value)}
        />

        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            label="Chauffeur"
            placeholder="Ex: Roméo K."
            value={chauffeur}
            onChange={(e) => setChauffeur(e.target.value)}
          />
          <Input
            label="Immatriculation"
            placeholder="Ex: BJ-4412-RB"
            value={immatriculation}
            onChange={(e) => setImmatriculation(e.target.value)}
          />
        </div>

        <Button type="submit" variant="cta" loading={submitting} className="w-full">
          <Send className="h-5 w-5" />
          <span>Créer le bon de transfert</span>
        </Button>
      </form>
    </div>
  );
}
