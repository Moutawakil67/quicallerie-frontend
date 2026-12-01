import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, CheckCircle2, ArrowRight } from 'lucide-react';
import { useAuth } from '../../../auth/useAuth';
import { ROLES, TRANSFERT_STATUTS } from '../../../config/constants';
import { listTransferts } from '../api';
import { formatDateTime } from '../../../lib/format';
import { normalizeError } from '../../../lib/api/errors';
import { Button } from '../../../components/ui/Button';
import { Badge } from '../../../components/ui/Badge';
import { DataState } from '../../../components/shared/DataState';

export function TransfertsListPage() {
  const { user, activeAgenceId, can } = useAuth();
  const [tab, setTab] = useState('tous');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const scope = user?.role === ROLES.ADMIN ? null : activeAgenceId;
      setItems(await listTransferts(scope));
    } catch (err) {
      setError(normalizeError(err).message);
    } finally {
      setLoading(false);
    }
  }, [user?.role, activeAgenceId]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = items.filter((t) => {
    if (tab === 'envois') return t.agenceSourceId === activeAgenceId;
    if (tab === 'receptions') return t.agenceCibleId === activeAgenceId;
    return true;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-brand-primary">
            Transferts Inter-Agences
          </h1>
          <p className="text-sm text-slate-600">
            Le stock ne bouge qu&apos;à la validation par le dépôt destinataire (R14).
          </p>
        </div>
        {can('transferts.creer') && (
          <Link to="/transferts/nouveau">
            <Button variant="cta">
              <Plus className="h-5 w-5" />
              <span>Nouveau transfert</span>
            </Button>
          </Link>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { key: 'tous', label: 'Tous' },
          { key: 'envois', label: 'Envois' },
          { key: 'receptions', label: 'Réceptions attendues' },
        ].map((t) => (
          <Button
            key={t.key}
            variant={tab === t.key ? 'primary' : 'secondary'}
            onClick={() => setTab(t.key)}
            className="min-h-[40px]"
          >
            {t.label}
          </Button>
        ))}
      </div>

      <DataState
        loading={loading}
        error={error}
        empty={filtered.length === 0}
        onRetry={load}
        emptyTitle="Aucun transfert"
      >
        <div className="space-y-3">
          {filtered.map((t) => {
            const st = TRANSFERT_STATUTS[t.statut] || {
              label: t.statut,
              tone: 'neutral',
            };
            const canValidateThis =
              t.statut === 'en_transit' &&
              can('transferts.valider') &&
              (user?.role === ROLES.ADMIN || t.agenceCibleId === activeAgenceId);

            return (
              <div
                key={t.id}
                className="rounded-xl border-[1.5px] border-slate-300 bg-white p-4 shadow-card space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-extrabold">
                        {t.numero}
                      </span>
                      <Badge tone={st.tone}>{st.label}</Badge>
                    </div>
                    <p className="mt-1 text-base font-extrabold text-brand-primary">
                      {t.produitNom} — {t.quantite} unité(s)
                    </p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-btp-info">
                      <span>{t.agenceSourceNom}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                      <span>{t.agenceCibleNom}</span>
                    </p>
                    <p className="text-xs text-slate-500">
                      {t.chauffeur ? `Chauffeur : ${t.chauffeur} (${t.immatriculation}) • ` : ''}
                      {formatDateTime(t.createdAt)}
                    </p>
                  </div>

                  {canValidateThis && (
                    <Link to={`/transferts/${t.id}/valider`}>
                      <Button variant="cta">
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Valider quai</span>
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </DataState>
    </div>
  );
}
