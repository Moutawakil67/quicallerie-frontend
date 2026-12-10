import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, BookmarkCheck } from 'lucide-react';
import { useAuth } from '../../../auth/useAuth';
import { listClients } from '../../clients/api';
import { listProduits } from '../../produits/api';
import { createReservation } from '../api';
import { normalizeError } from '../../../lib/api/errors';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { Alert } from '../../../components/ui/Alert';
import { Spinner } from '../../../components/ui/Spinner';

export function ReservationCreatePage() {
  const { activeAgenceId } = useAuth();
  const navigate = useNavigate();

  const [clients, setClients] = useState([]);
  const [produits, setProduits] = useState([]);
  const [loading, setLoading] = useState(true);

  const [clientId, setClientId] = useState('');
  const [produitId, setProduitId] = useState('');
  const [quantite, setQuantite] = useState('1');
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
        if (prods.length > 0) setProduitId(String(prods[0].id));
      } catch (err) {
        setError(normalizeError(err).message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const selectedProduit = produits.find((p) => p.id === Number(produitId));
  const stockDispo = Number(selectedProduit?.stocks?.[activeAgenceId] ?? 0);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await createReservation({
        agenceId: activeAgenceId,
        clientId,
        produitId,
        quantite,
      });
      navigate('/reservations');
    } catch (err) {
      setError(normalizeError(err).message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <Spinner />;

  return (
    <div className="mx-auto max-w-lg space-y-5">
      <div className="flex items-center gap-3">
        <Link to="/reservations">
          <Button variant="secondary" className="min-h-[44px]">
            <ArrowLeft className="h-4 w-4" />
            <span>Réservations</span>
          </Button>
        </Link>
        <h1 className="text-2xl font-extrabold text-brand-primary">
          Créer une Réservation (7 jours)
        </h1>
      </div>

      {error && <Alert type="error">{error}</Alert>}

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border-[1.5px] border-brand-primary bg-white p-5 shadow-card space-y-4"
      >
        <Alert type="info">
          Le stock réservé est bloqué pendant 7 jours (R12). Disponible réel :{' '}
          <strong>{stockDispo}</strong> unité(s).
        </Alert>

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

        <Select
          label="Produit à bloquer"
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
          label={`Quantité (max disponible : ${stockDispo})`}
          type="number"
          min="1"
          max={Math.max(1, stockDispo)}
          required
          value={quantite}
          onChange={(e) => setQuantite(e.target.value)}
        />

        <Button
          type="submit"
          variant="cta"
          disabled={stockDispo <= 0}
          loading={submitting}
          className="w-full"
        >
          <BookmarkCheck className="h-5 w-5" />
          <span>Bloquer le stock (7 jours)</span>
        </Button>
      </form>
    </div>
  );
}
