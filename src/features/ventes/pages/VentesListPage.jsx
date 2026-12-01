import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import { useAuth } from '../../../auth/useAuth';
import { listVentes } from '../api';
import { formatDateTime } from '../../../lib/format';
import { normalizeError } from '../../../lib/api/errors';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { MoneyText } from '../../../components/shared/MoneyText';
import { StatusBadge } from '../../../components/shared/StatusBadge';
import { DataState } from '../../../components/shared/DataState';

export function VentesListPage() {
  const { activeAgenceId, can } = useAuth();
  const navigate = useNavigate();

  const [ventes, setVentes] = useState([]);
  const [statut, setStatut] = useState('');
  const [date, setDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadVentes = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setVentes(await listVentes({ agenceId: activeAgenceId, statut, date }));
    } catch (err) {
      setError(normalizeError(err).message);
    } finally {
      setLoading(false);
    }
  }, [activeAgenceId, statut, date]);

  useEffect(() => {
    loadVentes();
  }, [loadVentes]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-brand-primary">
            Journal des Ventes
          </h1>
          <p className="text-sm text-slate-600">
            Historique des encaissements et annulations.
          </p>
        </div>

        {can('ventes.creer') && (
          <Link to="/caisse">
            <Button variant="cta">
              <ShoppingCart className="h-5 w-5" />
              <span>Nouvelle vente</span>
            </Button>
          </Link>
        )}
      </div>

      <div className="grid gap-3 rounded-xl border-[1.5px] border-slate-300 bg-white p-4 sm:grid-cols-3">
        <Select
          label="Statut"
          value={statut}
          onChange={(e) => setStatut(e.target.value)}
        >
          <option value="">Tous les statuts</option>
          <option value="validee">Validée</option>
          <option value="annulee">Annulée</option>
        </Select>

        <Input
          label="Date"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />

        <div className="flex items-end">
          <Button
            variant="secondary"
            onClick={() => {
              setStatut('');
              setDate('');
            }}
            className="w-full"
          >
            Réinitialiser filtres
          </Button>
        </div>
      </div>

      <DataState
        loading={loading}
        error={error}
        empty={ventes.length === 0}
        onRetry={loadVentes}
        emptyTitle="Aucune vente"
        emptyDescription="Aucune transaction trouvée pour ces critères."
      >
        <div className="space-y-2.5">
          {ventes.map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => navigate(`/ventes/${v.id}`)}
              className="flex w-full flex-wrap items-center justify-between gap-3 rounded-xl border-[1.5px] border-slate-300 bg-white p-4 text-left hover:border-brand-primary"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-extrabold text-brand-primary">
                    {v.numero}
                  </span>
                  <StatusBadge status={v.statut} />
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  {formatDateTime(v.createdAt)} • Caissier : {v.caissierNom}
                </p>
              </div>
              <MoneyText amount={v.total} className="text-lg" />
            </button>
          ))}
        </div>
      </DataState>
    </div>
  );
}
