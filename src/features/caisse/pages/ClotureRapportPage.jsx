import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Printer } from 'lucide-react';
import { getCloture } from '../api';
import { formatDate, formatDateTime, formatFCFA } from '../../../lib/format';
import { normalizeError } from '../../../lib/api/errors';
import { Button } from '../../../components/ui/Button';
import { Badge } from '../../../components/ui/Badge';
import { DataState } from '../../../components/shared/DataState';

export function ClotureRapportPage() {
  const { id } = useParams();
  const [cloture, setCloture] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setCloture(await getCloture(id));
    } catch (err) {
      setError(normalizeError(err).message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex items-center justify-between print:hidden">
        <Link to="/caisse/cloture">
          <Button variant="secondary" className="min-h-[44px]">
            <ArrowLeft className="h-4 w-4" />
            <span>Clôtures</span>
          </Button>
        </Link>
        <Button variant="cta" onClick={() => window.print()}>
          <Printer className="h-4 w-4" />
          <span>Imprimer PV</span>
        </Button>
      </div>

      <DataState loading={loading} error={error} empty={!cloture} onRetry={load}>
        {cloture && (
          <div className="rounded-xl border-[1.5px] border-brand-primary bg-white p-6 shadow-card space-y-5 print:border-0 print:shadow-none">
            <div className="flex items-start justify-between border-b border-slate-300 pb-4">
              <div>
                <p className="text-xs font-bold uppercase text-slate-500">
                  Procès-Verbal de Clôture Journalière
                </p>
                <h1 className="font-mono text-xl font-extrabold text-brand-primary">
                  {cloture.numero}
                </h1>
                <p className="text-sm text-slate-600">
                  {cloture.agenceNom} • Journée du {formatDate(cloture.date)}
                </p>
              </div>
              <Badge tone="success">FIGÉE (R15)</Badge>
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between py-1.5 border-b border-slate-200">
                <span>Total ventes Espèces</span>
                <span className="tabular-nums font-bold">{formatFCFA(cloture.totalEspeces)}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-200">
                <span>Total ventes Mobile Money</span>
                <span className="tabular-nums font-bold">{formatFCFA(cloture.totalMomo)}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-200">
                <span>Total ventes Crédit (à terme)</span>
                <span className="tabular-nums font-bold">{formatFCFA(cloture.totalCredit)}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-200 text-btp-danger">
                <span>Total Dépenses caisse</span>
                <span className="tabular-nums font-bold">-{formatFCFA(cloture.totalDepenses)}</span>
              </div>
              <div className="flex justify-between pt-2 text-lg font-extrabold">
                <span>Bénéfice net encaissé</span>
                <span className="tabular-nums text-btp-success-dark">
                  {formatFCFA(cloture.beneficeNet)}
                </span>
              </div>
            </div>

            <div className="border-t border-dashed border-slate-300 pt-3 text-xs text-slate-600 flex justify-between">
              <span>Clôturée par : {cloture.auteur}</span>
              <span>Horodatage : {formatDateTime(cloture.createdAt)}</span>
            </div>
          </div>
        )}
      </DataState>
    </div>
  );
}
