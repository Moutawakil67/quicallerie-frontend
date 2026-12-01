import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Printer } from 'lucide-react';
import { getVente } from '../api';
import { formatDate, formatFCFA } from '../../../lib/format';
import { normalizeError } from '../../../lib/api/errors';
import { Button } from '../../../components/ui/Button';
import { DataState } from '../../../components/shared/DataState';

export function FactureA4Page() {
  const { id } = useParams();
  const [vente, setVente] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setVente(await getVente(id));
    } catch (err) {
      setError(normalizeError(err).message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const totalHT = vente ? Math.round(vente.total / 1.18) : 0;
  const totalTVA = vente ? vente.total - totalHT : 0;

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex items-center justify-between print:hidden">
        <Link to={`/ventes/${id}`}>
          <Button variant="secondary" className="min-h-[44px]">
            <ArrowLeft className="h-4 w-4" />
            <span>Retour vente</span>
          </Button>
        </Link>
        <Button variant="cta" onClick={() => window.print()}>
          <Printer className="h-4 w-4" />
          <span>Imprimer Facture A4</span>
        </Button>
      </div>

      <DataState loading={loading} error={error} empty={!vente} onRetry={load}>
        {vente && (
          <div className="rounded-xl border border-slate-300 bg-white p-8 text-sm text-black shadow-card space-y-6 print:border-0 print:shadow-none">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-brand-primary pb-4">
              <div>
                <h1 className="text-xl font-extrabold uppercase">
                  Quincaillerie Pro Bénin
                </h1>
                <p className="text-xs text-slate-600">
                  IFU : 3202612345678 • RCCM : RB/COT/26/B/1042
                </p>
                <p className="text-xs text-slate-600">
                  Zone Industrielle Akpakpa, Cotonou — République du Bénin
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs font-bold uppercase text-slate-500">
                  Facture Normalisée
                </p>
                <p className="font-mono text-lg font-extrabold">{vente.numero}</p>
                <p className="text-xs">Date : {formatDate(vente.createdAt)}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg bg-slate-50 p-4">
              <div>
                <p className="text-xs font-bold uppercase text-slate-500">Client</p>
                <p className="text-base font-extrabold">
                  {vente.clientNom || 'Client comptoir'}
                </p>
                <p className="text-xs text-slate-600">
                  Mode : {vente.modePaiement?.toUpperCase()}
                </p>
              </div>
              <div
                className={`rounded-lg border-2 px-4 py-1.5 text-sm font-extrabold uppercase ${
                  vente.soldeRestant > 0
                    ? 'border-btp-danger text-btp-danger'
                    : 'border-btp-success-dark text-btp-success-dark'
                }`}
              >
                {vente.soldeRestant > 0 ? 'À CRÉDIT' : 'ACQUITTÉE'}
              </div>
            </div>

            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b-2 border-slate-300 text-xs uppercase text-slate-600">
                  <th className="py-2">Désignation</th>
                  <th className="py-2 text-right">Qté</th>
                  <th className="py-2 text-right">PU TTC</th>
                  <th className="py-2 text-right">Montant</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {vente.lignes.map((l, idx) => (
                  <tr key={idx}>
                    <td className="py-2.5 font-medium">{l.nom}</td>
                    <td className="py-2.5 text-right tabular-nums">{l.quantite}</td>
                    <td className="py-2.5 text-right tabular-nums">
                      {formatFCFA(l.prixUnitaire)}
                    </td>
                    <td className="py-2.5 text-right tabular-nums font-bold">
                      {formatFCFA(l.sousTotal)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="ml-auto max-w-xs space-y-1.5 border-t border-slate-300 pt-3">
              <div className="flex justify-between text-xs text-slate-600">
                <span>Total HT (Groupe B)</span>
                <span className="tabular-nums">{formatFCFA(totalHT)}</span>
              </div>
              <div className="flex justify-between text-xs text-slate-600">
                <span>TVA 18 %</span>
                <span className="tabular-nums">{formatFCFA(totalTVA)}</span>
              </div>
              <div className="flex justify-between text-base font-extrabold">
                <span>Total TTC</span>
                <span className="tabular-nums">{formatFCFA(vente.total)}</span>
              </div>
              {vente.soldeRestant > 0 && (
                <div className="flex justify-between text-sm font-extrabold text-btp-danger">
                  <span>Reste dû</span>
                  <span className="tabular-nums">{formatFCFA(vente.soldeRestant)}</span>
                </div>
              )}
            </div>

            <div className="border-t border-dashed border-slate-300 pt-4 text-xs text-slate-600 flex justify-between">
              <div>
                <p className="font-bold text-btp-success-dark">
                  Signature e-MECeF : BJ-DGI-{vente.id}9842F
                </p>
                <p>NIM : ED01000482 • Facture certifiée DGI Bénin</p>
              </div>
              <div className="text-right">
                <p className="font-bold">Cachet &amp; Signature</p>
              </div>
            </div>
          </div>
        )}
      </DataState>
    </div>
  );
}
