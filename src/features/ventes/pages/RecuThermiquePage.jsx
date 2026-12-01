import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Printer } from 'lucide-react';
import { getVente } from '../api';
import { formatDateTime, formatFCFA } from '../../../lib/format';
import { normalizeError } from '../../../lib/api/errors';
import { Button } from '../../../components/ui/Button';
import { DataState } from '../../../components/shared/DataState';

export function RecuThermiquePage() {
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

  return (
    <div className="mx-auto max-w-md space-y-4">
      <div className="flex items-center justify-between print:hidden">
        <Link to={`/ventes/${id}`}>
          <Button variant="secondary" className="min-h-[44px]">
            <ArrowLeft className="h-4 w-4" />
            <span>Retour vente</span>
          </Button>
        </Link>
        <Button variant="cta" onClick={() => window.print()}>
          <Printer className="h-4 w-4" />
          <span>Imprimer 80mm</span>
        </Button>
      </div>

      <DataState loading={loading} error={error} empty={!vente} onRetry={load}>
        {vente && (
          <div className="mx-auto w-[320px] rounded-lg border border-slate-300 bg-white p-4 font-mono text-xs text-black shadow-card print:border-0 print:shadow-none">
            <div className="border-b border-dashed border-black pb-2 text-center">
              <p className="text-sm font-extrabold">QUINCAILLERIE PRO BÉNIN</p>
              <p>IFU : 3202612345678 • RCCM : RB/COT/26</p>
              <p>Cotonou — Akpakpa • Tél : +229 21 30 00 00</p>
            </div>

            <div className="my-2 space-y-0.5 border-b border-dashed border-black pb-2">
              <p>Ticket : {vente.numero}</p>
              <p>Date : {formatDateTime(vente.createdAt)}</p>
              <p>Client : {vente.clientNom || 'Comptoir'}</p>
              <p>Caissier : {vente.caissierNom}</p>
            </div>

            <div className="space-y-1.5 border-b border-dashed border-black pb-2">
              {vente.lignes.map((l, idx) => (
                <div key={idx}>
                  <p className="font-bold">{l.nom}</p>
                  <div className="flex justify-between">
                    <span>
                      {l.quantite} x {formatFCFA(l.prixUnitaire)}
                    </span>
                    <span className="font-bold">{formatFCFA(l.sousTotal)}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="my-2 space-y-1 border-b border-dashed border-black pb-2">
              {vente.remiseMontant > 0 && (
                <div className="flex justify-between">
                  <span>Remise ({vente.remisePourcent}%)</span>
                  <span>-{formatFCFA(vente.remiseMontant)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm font-extrabold">
                <span>TOTAL TTC</span>
                <span>{formatFCFA(vente.total)}</span>
              </div>
              <div className="flex justify-between">
                <span>Mode ({vente.modePaiement})</span>
                <span>{formatFCFA(vente.montantPaye ?? vente.total)}</span>
              </div>
              {vente.soldeRestant > 0 && (
                <div className="flex justify-between font-bold">
                  <span>RESTE DÛ</span>
                  <span>{formatFCFA(vente.soldeRestant)}</span>
                </div>
              )}
            </div>

            <div className="pt-1 text-center text-[10px]">
              <p className="font-bold">DGI e-MECeF • Groupe B (TVA 18% incl.)</p>
              <p>Code : BJ-{vente.numero}-MECEF</p>
              <p className="mt-1">Merci de votre confiance !</p>
            </div>
          </div>
        )}
      </DataState>
    </div>
  );
}
