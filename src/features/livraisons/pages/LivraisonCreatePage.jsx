import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Truck } from 'lucide-react';
import { useAuth } from '../../../auth/useAuth';
import { listVentes } from '../../ventes/api';
import { createLivraison } from '../api';
import { normalizeError } from '../../../lib/api/errors';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { Alert } from '../../../components/ui/Alert';
import { Spinner } from '../../../components/ui/Spinner';

export function LivraisonCreatePage() {
  const { activeAgenceId } = useAuth();
  const navigate = useNavigate();

  const [ventes, setVentes] = useState([]);
  const [loading, setLoading] = useState(true);

  const [venteId, setVenteId] = useState('');
  const [adresseChantier, setAdresseChantier] = useState('');
  const [chauffeur, setChauffeur] = useState('');
  const [immatriculation, setImmatriculation] = useState('');
  const [fraisLivraison, setFraisLivraison] = useState('5000');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const list = await listVentes({
          agenceId: activeAgenceId,
          statut: 'validee',
        });
        setVentes(list);
        if (list.length > 0) setVenteId(String(list[0].id));
      } catch (err) {
        setError(normalizeError(err).message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [activeAgenceId]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await createLivraison({
        venteId,
        adresseChantier,
        chauffeur,
        immatriculation,
        fraisLivraison,
      });
      navigate('/livraisons');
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
        <Link to="/livraisons">
          <Button variant="secondary" className="min-h-[44px]">
            <ArrowLeft className="h-4 w-4" />
            <span>Livraisons</span>
          </Button>
        </Link>
        <h1 className="text-2xl font-extrabold text-brand-primary">
          Nouveau Bon de Livraison
        </h1>
      </div>

      {error && <Alert type="error">{error}</Alert>}

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border-[1.5px] border-brand-primary bg-white p-5 shadow-card space-y-4"
      >
        <Select
          label="Vente associée (max 1 bon par vente — R19)"
          required
          value={venteId}
          onChange={(e) => setVenteId(e.target.value)}
        >
          {ventes.map((v) => (
            <option key={v.id} value={v.id}>
              {v.numero} — {v.clientNom} ({v.total} FCFA)
            </option>
          ))}
        </Select>

        <Input
          label="Adresse exacte du chantier"
          required
          placeholder="Ex: Chantier R+2 Calavi Kpota"
          value={adresseChantier}
          onChange={(e) => setAdresseChantier(e.target.value)}
        />

        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            label="Nom du chauffeur"
            required
            value={chauffeur}
            onChange={(e) => setChauffeur(e.target.value)}
          />
          <Input
            label="Immatriculation camion"
            placeholder="Ex: BJ-7810-RB"
            value={immatriculation}
            onChange={(e) => setImmatriculation(e.target.value)}
          />
        </div>

        <Input
          label="Frais de transport benne (FCFA)"
          type="number"
          min="0"
          value={fraisLivraison}
          onChange={(e) => setFraisLivraison(e.target.value)}
        />

        <Button type="submit" variant="cta" loading={submitting} className="w-full">
          <Truck className="h-5 w-5" />
          <span>Émettre le bon de livraison</span>
        </Button>
      </form>
    </div>
  );
}
