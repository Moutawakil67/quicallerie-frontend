import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Minus,
  Trash2,
  ShoppingCart,
  CheckCircle2,
  Search,
  Percent,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../../../auth/useAuth';
import {
  MOMO_OPERATORS,
  PAYMENT_MODES,
} from '../../../config/constants';
import { USE_MOCK } from '../../../lib/api/client';
import { listProduits } from '../../produits/api';
import { listClients } from '../../clients/api';
import { demanderRemise, getRemise, listRemises } from '../../remises/api';
import { createVente } from '../api';
import { usePanier } from '../hooks/usePanier';
import { normalizeError } from '../../../lib/api/errors';
import { enqueueOfflineSale, isAppOnline } from '../../../lib/offline/syncQueue';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { Alert } from '../../../components/ui/Alert';
import { Badge } from '../../../components/ui/Badge';
import { MoneyText } from '../../../components/shared/MoneyText';
import { StockBadge } from '../../../components/shared/StockBadge';
import { DataState } from '../../../components/shared/DataState';

export function CaissePage() {
  const { user, activeAgenceId, activeAgence, remisePlafonds, refreshParametres, can } = useAuth();
  const canApproveRemise = can('remises.approuver');
  const {
    lignes,
    total,
    ajouterProduit,
    updateQuantite,
    toggleTarif,
    retirerLigne,
    viderPanier,
  } = usePanier();

  const [produits, setProduits] = useState([]);
  const [clients, setClients] = useState([]);
  const [remisesApprouvees, setRemisesApprouvees] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Phase 2 : mode paiement, client, remise
  const [clientId, setClientId] = useState('');
  const [modePaiement, setModePaiement] = useState('especes');
  const [operateurMomo, setOperateurMomo] = useState(MOMO_OPERATORS[0].value);
  const [referencePaiement, setReferencePaiement] = useState('');
  const [montantPaye, setMontantPaye] = useState('0');
  const [modeAcompte, setModeAcompte] = useState('especes');
  const [referenceAcompte, setReferenceAcompte] = useState('');
  const [dateEcheance, setDateEcheance] = useState('');

  const [remisePourcent, setRemisePourcent] = useState('0');
  const [remiseMotif, setRemiseMotif] = useState('');
  const [selectedRemiseId, setSelectedRemiseId] = useState('');
  const [pendingRemise, setPendingRemise] = useState(null);
  const [checkingRemise, setCheckingRemise] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [saleError, setSaleError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [lastVente, setLastVente] = useState(null);

  const plafondRole = Number(remisePlafonds?.[user?.role] ?? 0);
  const maxPlafond = Math.max(
    Number(remisePlafonds?.caissier ?? 0),
    Number(remisePlafonds?.responsable ?? 0),
    Number(remisePlafonds?.admin ?? 0),
    plafondRole
  );
  const selectedRemise =
    remisesApprouvees.find((r) => String(r.id) === String(selectedRemiseId)) || null;
  const pctNum = selectedRemise
    ? Number(selectedRemise.pourcentage || 0)
    : Math.max(0, Number(remisePourcent || 0));
  const remiseMontant = selectedRemise
    ? Math.min(Number(selectedRemise.montantRemise || 0), total)
    : Math.round((total * pctNum) / 100);
  const totalNet = Math.max(0, total - remiseMontant);
  const depassePlafond = !selectedRemise && pctNum > plafondRole;
  const needsRemiseApproval =
    !USE_MOCK &&
    pctNum > 0 &&
    !selectedRemise &&
    (depassePlafond || !canApproveRemise);

  useEffect(() => {
    refreshParametres();
  }, [refreshParametres]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [prods, cls, approved] = await Promise.all([
        listProduits({ search }),
        listClients({ withStats: false }),
        listRemises(activeAgenceId, { statut: 'APPROUVEE' }).catch(() => []),
      ]);
      setProduits(prods);
      setClients(cls);
      setRemisesApprouvees(approved);
      setSelectedRemiseId((prev) =>
        prev && approved.some((r) => String(r.id) === String(prev)) ? prev : ''
      );
    } catch (err) {
      setError(normalizeError(err).message);
    } finally {
      setLoading(false);
    }
  }, [search, activeAgenceId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleDemanderApprobation() {
    setSaleError('');
    setInfoMsg('');
    try {
      const clientNom =
        clients.find((c) => c.id === Number(clientId))?.nom || 'Client comptoir';
      const demande = await demanderRemise({
        agenceId: activeAgenceId,
        clientNom,
        demandeur: user.nom,
        montantBrut: total,
        pourcentage: pctNum,
        motif: remiseMotif || 'Demande caisse',
        maxPourcentage: maxPlafond,
      });
      setPendingRemise(demande);
      setInfoMsg(
        `Demande de remise #${demande.id} (${pctNum} %) envoyée pour approbation au Responsable / Admin.`
      );
    } catch (err) {
      setSaleError(normalizeError(err).message);
    }
  }

  async function handleCheckPendingRemise() {
    if (!pendingRemise) return;
    setCheckingRemise(true);
    setSaleError('');
    setInfoMsg('');
    try {
      const [updated, approved] = await Promise.all([
        getRemise(pendingRemise.id),
        listRemises(activeAgenceId, { statut: 'APPROUVEE' }).catch(() => []),
      ]);
      setRemisesApprouvees(approved);
      setPendingRemise(updated);
      if (updated.statut === 'approuvee') {
        setSelectedRemiseId(String(updated.id));
        setPendingRemise(null);
        setInfoMsg(
          `Remise #${updated.id} (${updated.pourcentage} %) approuvée et appliquée à la caisse.`
        );
      } else if (updated.statut === 'refusee') {
        setSaleError(`La demande de remise #${updated.id} a été refusée.`);
      } else {
        setInfoMsg(`La demande #${updated.id} est toujours en attente d'approbation.`);
      }
    } catch (err) {
      setSaleError(normalizeError(err).message);
    } finally {
      setCheckingRemise(false);
    }
  }

  async function handleEncaisser() {
    setSaleError('');
    setInfoMsg('');
    setLastVente(null);
    setSubmitting(true);

    const payload = {
      agenceId: activeAgenceId,
      caissierId: user.id,
      caissierNom: user.nom,
      role: user.role,
      clientId: clientId ? Number(clientId) : null,
      modePaiement,
      operateurMomo,
      referencePaiement,
      remiseId: selectedRemise ? selectedRemise.id : null,
      remisePourcent: pctNum,
      remiseApprouvee: Boolean(selectedRemise),
      autoApproveRemise: Boolean(
        !USE_MOCK && !selectedRemise && pctNum > 0 && canApproveRemise
      ),
      remiseMotif,
      remiseMontant,
      montantBrut: total,
      plafondRole,
      maxPlafond,
      montantPaye: modePaiement === 'credit' ? Number(montantPaye || 0) : totalNet,
      modeAcompte: modePaiement === 'credit' ? modeAcompte : 'especes',
      referenceAcompte: modePaiement === 'credit' ? referenceAcompte : '',
      dateEcheance: modePaiement === 'credit' ? dateEcheance : null,
      lignes: lignes.map((l) => ({
        produitId: l.produitId,
        quantite: l.quantite,
        tarif: l.tarif,
      })),
    };

    if (!isAppOnline()) {
      const queued = enqueueOfflineSale(payload);
      setInfoMsg(
        `Vente enregistrée localement (mode hors ligne • ID ${queued.uuid.slice(0, 8)}). Synchronisation automatique au retour du réseau.`
      );
      viderPanier();
      setSubmitting(false);
      return;
    }

    try {
      const vente = await createVente(payload);
      setLastVente(vente);
      viderPanier();
      setSelectedRemiseId('');
      setPendingRemise(null);
      setRemisePourcent('0');
      setRemiseMotif('');
      setReferencePaiement('');
      setMontantPaye('0');
      setModeAcompte('especes');
      setReferenceAcompte('');
      await loadData();
    } catch (err) {
      setSaleError(normalizeError(err).message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-extrabold text-brand-primary">
            Caisse — Nouvelle Vente
          </h1>
          <p className="text-sm text-slate-600">
            Espèces, Mobile Money et Crédit • {activeAgence?.nom}
          </p>
        </div>
        <Link to="/ventes">
          <Button variant="secondary" className="min-h-[44px]">
            Journal des ventes
          </Button>
        </Link>
      </div>

      {lastVente && (
        <Alert type="success" title={`Vente ${lastVente.numero} validée`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span>
              Total : <MoneyText amount={lastVente.total} />{' '}
              {lastVente.remiseMontant > 0 && (
                <>
                  • Remise : -<MoneyText amount={lastVente.remiseMontant} />{' '}
                </>
              )}
              {lastVente.soldeRestant > 0 && (
                <>
                  • Reste dû : <MoneyText amount={lastVente.soldeRestant} danger />
                </>
              )}
            </span>
            <div className="flex gap-3">
              <Link to={`/ventes/${lastVente.id}/recu`} className="font-bold underline">
                Reçu 80mm
              </Link>
              <Link to={`/ventes/${lastVente.id}`} className="font-bold underline">
                Détail
              </Link>
            </div>
          </div>
        </Alert>
      )}

      {infoMsg && <Alert type="info">{infoMsg}</Alert>}
      {saleError && <Alert type="error">{saleError}</Alert>}

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Liste produits */}
        <div className="space-y-3 lg:col-span-7">
          <div className="relative">
            <Input
              label="Ajouter un article au panier"
              placeholder="Rechercher par nom ou référence..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
            <Search className="pointer-events-none absolute left-3 top-[42px] h-4 w-4 text-slate-400" />
          </div>

          <DataState
            loading={loading}
            error={error}
            empty={produits.length === 0}
            onRetry={loadData}
            emptyTitle="Aucun produit trouvé"
          >
            <div className="grid gap-2.5 sm:grid-cols-2">
              {produits.map((p) => {
                const stock = Number(p.stocks?.[activeAgenceId] ?? 0);
                const indispo = stock <= 0;

                return (
                  <button
                    key={p.id}
                    type="button"
                    disabled={indispo}
                    onClick={() => ajouterProduit(p, activeAgenceId)}
                    className="flex flex-col justify-between rounded-xl border-[1.5px] border-slate-300 bg-white p-3.5 text-left transition hover:border-brand-primary active:bg-surface-container-low disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <div className="flex items-start justify-between gap-2 w-full">
                      <span className="font-mono text-xs font-bold text-slate-500">
                        {p.reference}
                      </span>
                      <StockBadge
                        quantity={stock}
                        minimum={p.stockMinimum}
                        unite={p.unite}
                      />
                    </div>
                    <p className="mt-1.5 text-sm font-extrabold text-brand-primary">
                      {p.nom}
                    </p>
                    <div className="mt-2 flex items-center justify-between text-xs text-slate-600 w-full">
                      <span>
                        Détail : <MoneyText amount={p.prixDetail} />
                      </span>
                      <span>
                        Gros : <MoneyText amount={p.prixGros} />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </DataState>
        </div>

        {/* Panier + Paiement Phase 2 */}
        <div className="lg:col-span-5">
          <div className="rounded-xl border-[1.5px] border-brand-primary bg-white p-4 shadow-card space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h2 className="flex items-center gap-2 text-lg font-extrabold text-brand-primary">
                <ShoppingCart className="h-5 w-5 text-brand-accent" />
                <span>Panier ({lignes.length})</span>
              </h2>
              {lignes.length > 0 && (
                <button
                  type="button"
                  onClick={viderPanier}
                  className="text-xs font-bold text-btp-danger hover:underline"
                >
                  Vider
                </button>
              )}
            </div>

            {lignes.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-500">
                Touchez un article à gauche pour l&apos;ajouter au panier.
              </p>
            ) : (
              <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                {lignes.map((line) => {
                  const unitPrice =
                    line.tarif === 'gros' ? line.prixGros : line.prixDetail;

                  return (
                    <div
                      key={line.produitId}
                      className="rounded-lg border border-slate-200 bg-surface-container-low p-3 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-bold text-brand-primary">
                          {line.nom}
                        </p>
                        <button
                          type="button"
                          onClick={() => retirerLigne(line.produitId)}
                          aria-label="Retirer"
                          className="text-slate-500 hover:text-btp-danger"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => toggleTarif(line.produitId)}
                          className="min-h-[36px] rounded-md border border-slate-300 bg-white px-2.5 text-xs font-bold text-btp-info"
                        >
                          Tarif : {line.tarif === 'gros' ? 'GROS' : 'DÉTAIL'}
                        </button>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantite(line.produitId, line.quantite - 1)
                            }
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 bg-white font-bold"
                          >
                            <Minus className="h-4 w-4" />
                          </button>
                          <span className="w-8 text-center tabular-nums text-sm font-extrabold">
                            {line.quantite}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantite(line.produitId, line.quantite + 1)
                            }
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 bg-white font-bold"
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      <div className="flex justify-between text-xs text-slate-600">
                        <span>PU : <MoneyText amount={unitPrice} /></span>
                        <span>
                          Sous-total : <MoneyText amount={unitPrice * line.quantite} />
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="space-y-3 border-t border-slate-200 pt-3">
              <Select
                label={
                  modePaiement === 'credit'
                    ? 'Client (obligatoire pour crédit)'
                    : 'Client (optionnel)'
                }
                required={modePaiement === 'credit'}
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
              >
                <option value="">Client comptoir anonyme</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nom} ({c.telephone})
                  </option>
                ))}
              </Select>

              <Select
                label="Mode de paiement"
                value={modePaiement}
                onChange={(e) => setModePaiement(e.target.value)}
              >
                {PAYMENT_MODES.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </Select>

              {modePaiement === 'momo' && (
                <div className="grid gap-2 sm:grid-cols-2">
                  <Select
                    label="Opérateur"
                    value={operateurMomo}
                    onChange={(e) => setOperateurMomo(e.target.value)}
                  >
                    {MOMO_OPERATORS.map((op) => (
                      <option key={op.value} value={op.value}>
                        {op.label}
                      </option>
                    ))}
                  </Select>
                  <Input
                    label="Référence transaction"
                    required
                    placeholder="Ex: MOMO-99281"
                    value={referencePaiement}
                    onChange={(e) => setReferencePaiement(e.target.value)}
                  />
                </div>
              )}

              {modePaiement === 'credit' && (
                <div className="space-y-2">
                  <div className="grid gap-2 sm:grid-cols-2">
                    <Input
                      label="Acompte versé (FCFA)"
                      type="number"
                      min="0"
                      max={totalNet}
                      value={montantPaye}
                      onChange={(e) => setMontantPaye(e.target.value)}
                    />
                    <Input
                      label="Date d'échéance"
                      type="date"
                      value={dateEcheance}
                      onChange={(e) => setDateEcheance(e.target.value)}
                    />
                  </div>
                  {Number(montantPaye || 0) > 0 && (
                    <div className="grid gap-2 sm:grid-cols-2">
                      <Select
                        label="Mode de l'acompte"
                        value={modeAcompte}
                        onChange={(e) => setModeAcompte(e.target.value)}
                      >
                        <option value="especes">Espèces</option>
                        <option value="momo">Mobile Money</option>
                      </Select>
                      {modeAcompte === 'momo' && (
                        <Input
                          label="Référence acompte"
                          required
                          placeholder="Ex: MOMO-99281"
                          value={referenceAcompte}
                          onChange={(e) => setReferenceAcompte(e.target.value)}
                        />
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Remise */}
              <div className="rounded-lg bg-surface-container-low p-3 space-y-2">
                {remisesApprouvees.length > 0 && (
                  <Select
                    label="Remise approuvée disponible"
                    value={selectedRemiseId}
                    onChange={(e) => {
                      setSelectedRemiseId(e.target.value);
                      if (e.target.value) {
                        setPendingRemise(null);
                      }
                    }}
                  >
                    <option value="">Aucune (saisie manuelle)</option>
                    {remisesApprouvees.map((r) => (
                      <option key={r.id} value={r.id}>
                        #{r.id} — {r.pourcentage} % ({r.montantRemise} FCFA)
                        {r.motif ? ` • ${r.motif}` : ''}
                      </option>
                    ))}
                  </Select>
                )}

                <div className="grid gap-2 sm:grid-cols-2">
                  <Input
                    label={`Remise % (plafond ${plafondRole}%)`}
                    type="number"
                    min="0"
                    max={maxPlafond}
                    disabled={Boolean(selectedRemise)}
                    value={selectedRemise ? String(selectedRemise.pourcentage) : remisePourcent}
                    onChange={(e) => {
                      setSelectedRemiseId('');
                      setRemisePourcent(e.target.value);
                    }}
                  />
                  {(depassePlafond || needsRemiseApproval || (canApproveRemise && pctNum > 0 && !selectedRemise)) && (
                    <Input
                      label="Motif remise (R10)"
                      placeholder="Ex: Gros chantier"
                      value={remiseMotif}
                      onChange={(e) => setRemiseMotif(e.target.value)}
                    />
                  )}
                </div>

                {selectedRemise && (
                  <div className="flex items-center justify-between text-xs text-emerald-700 font-semibold">
                    <span>
                      Remise #{selectedRemise.id} appliquée ({selectedRemise.pourcentage} %)
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedRemiseId('')}
                      className="underline hover:text-emerald-900"
                    >
                      Retirer
                    </button>
                  </div>
                )}

                {pendingRemise && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-slate-200 bg-white px-2.5 py-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-brand-primary">
                        Demande #{pendingRemise.id} ({pendingRemise.pourcentage} %)
                      </span>
                      <Badge
                        tone={
                          pendingRemise.statut === 'approuvee'
                            ? 'success'
                            : pendingRemise.statut === 'refusee'
                              ? 'danger'
                              : 'warning'
                        }
                      >
                        {pendingRemise.statut === 'approuvee'
                          ? 'Approuvée'
                          : pendingRemise.statut === 'refusee'
                            ? 'Refusée'
                            : 'En attente'}
                      </Badge>
                    </div>
                    <Button
                      variant="secondary"
                      loading={checkingRemise}
                      onClick={handleCheckPendingRemise}
                      className="min-h-[32px] px-2.5 text-xs"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>Vérifier statut</span>
                    </Button>
                  </div>
                )}

                {(depassePlafond || needsRemiseApproval) && (
                  <div className="space-y-1.5">
                    {!depassePlafond && needsRemiseApproval && (
                      <p className="text-xs text-slate-600">
                        Toute remise doit être approuvée avant encaissement en mode réel.
                      </p>
                    )}
                    <Button
                      variant="secondary"
                      onClick={handleDemanderApprobation}
                      disabled={lignes.length === 0}
                      className="w-full min-h-[40px] text-xs"
                    >
                      <Percent className="h-4 w-4" />
                      <span>Demander approbation ({pctNum} %)</span>
                    </Button>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-1">
                <div className="text-xs text-slate-600">
                  {remiseMontant > 0 && (
                    <p>Remise : -<MoneyText amount={remiseMontant} /></p>
                  )}
                  {modePaiement === 'credit' && (
                    <p className="font-bold text-btp-danger">
                      Reste dû :{' '}
                      <MoneyText
                        amount={Math.max(0, totalNet - Number(montantPaye || 0))}
                        danger
                      />
                    </p>
                  )}
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold uppercase text-slate-500">
                    Net à payer
                  </p>
                  <MoneyText amount={totalNet} className="text-2xl" />
                </div>
              </div>

              <Button
                variant="cta"
                disabled={lignes.length === 0 || depassePlafond || needsRemiseApproval}
                loading={submitting}
                onClick={handleEncaisser}
                className="w-full text-base"
              >
                <CheckCircle2 className="h-5 w-5" />
                <span>Encaisser</span>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
