import { REMISE_PLAFOND_PAR_ROLE, ROLES } from '../../config/constants';
import { USE_MOCK, apiFetch, mockDelay } from '../../lib/api/client';
import { ApiError } from '../../lib/api/errors';
import { mapVente, unwrapItem, unwrapList } from '../../lib/api/mappers';
import {
  getStockDisponible,
  nextId,
  readMockDb,
  writeMockDb,
} from '../../lib/api/mockDb';

export async function listVentes({ agenceId, statut = '', date = '', mode = '' } = {}) {
  if (!USE_MOCK) {
    const params = new URLSearchParams();
    if (agenceId) params.set('agence_id', agenceId);
    if (statut) params.set('statut', statut.toUpperCase());
    if (date) params.set('date_debut', date);
    if (date) params.set('date_fin', date);
    const res = await apiFetch(`/api/ventes?${params.toString()}`);
    return unwrapList(res).map(mapVente);
  }

  await mockDelay();
  const db = readMockDb();
  return db.ventes
    .filter((v) => (agenceId ? v.agenceId === Number(agenceId) : true))
    .filter((v) => (statut ? v.statut === statut : true))
    .filter((v) => (mode ? v.modePaiement === mode : true))
    .filter((v) => (date ? v.createdAt.slice(0, 10) === date : true));
}

export async function getVente(id) {
  if (!USE_MOCK) {
    return mapVente(unwrapItem(await apiFetch(`/api/ventes/${id}`)));
  }

  await mockDelay();
  const db = readMockDb();
  const vente = db.ventes.find((v) => v.id === Number(id));
  if (!vente) {
    throw new ApiError('Vente introuvable.', { status: 404 });
  }
  return vente;
}

export async function createVente({
  agenceId,
  caissierId,
  caissierNom,
  role = ROLES.CAISSIER,
  clientId = null,
  modePaiement = 'especes',
  operateurMomo = '',
  referencePaiement = '',
  remisePourcent = 0,
  remiseApprouvee = false,
  montantPaye = null,
  dateEcheance = null,
  lignes,
}) {
  if (!lignes || lignes.length === 0) {
    throw new ApiError('Le panier est vide.', { status: 422 });
  }

  // R11 : vente a credit exige un client
  if (modePaiement === 'credit' && !clientId) {
    throw new ApiError('Un client est obligatoire pour une vente à crédit (R11).', {
      status: 422,
      fieldErrors: { clientId: 'Sélectionnez un client.' },
    });
  }

  if (modePaiement === 'momo' && !String(referencePaiement || '').trim()) {
    throw new ApiError('La référence Mobile Money est obligatoire.', {
      status: 422,
      fieldErrors: { referencePaiement: 'Référence transaction requise.' },
    });
  }

  const pct = Number(remisePourcent || 0);
  const plafondRole = REMISE_PLAFOND_PAR_ROLE[role] ?? 3;
  if (pct < 0 || pct > 12) {
    throw new ApiError('La remise ne peut pas dépasser le plafond maximal de 12 % (R10).', {
      status: 422,
    });
  }
  if (pct > plafondRole && !remiseApprouvee) {
    throw new ApiError(
      `Remise supérieure à votre plafond (${plafondRole} %). Approbation requise (R10).`,
      { status: 422 }
    );
  }

  if (!USE_MOCK) {
    const modeApi =
      modePaiement === 'momo'
        ? 'MOBILE_MONEY'
        : modePaiement === 'credit'
          ? 'CREDIT'
          : 'ESPECES';

    const res = await apiFetch('/api/ventes', {
      method: 'POST',
      body: JSON.stringify({
        agence_id: agenceId ? Number(agenceId) : null,
        client_id: clientId ? Number(clientId) : null,
        mode_paiement: modeApi,
        reference_mobile_money: referencePaiement || null,
        date_echeance: dateEcheance || null,
        lignes: lignes.map((l) => ({
          produit_id: Number(l.produitId ?? l.produit_id),
          quantite: Number(l.quantite),
          type_prix: String(l.tarif ?? l.type_prix ?? 'detail').toUpperCase(),
        })),
      }),
    });
    return mapVente(unwrapItem(res));
  }

  await mockDelay();
  const db = readMockDb();
  const client = clientId
    ? db.clients.find((c) => c.id === Number(clientId))
    : null;

  const preparedLines = [];
  let totalBrut = 0;

  for (const line of lignes) {
    const produit = db.produits.find((p) => p.id === Number(line.produitId));
    if (!produit || !produit.actif) {
      throw new ApiError('Produit indisponible.', { status: 422 });
    }
    const qte = Number(line.quantite);
    const stockDispo = getStockDisponible(db, produit.id, agenceId);
    if (!Number.isFinite(qte) || qte <= 0) {
      throw new ApiError(`Quantité invalide pour ${produit.nom}.`, { status: 422 });
    }
    if (qte > stockDispo) {
      throw new ApiError(
        `Stock disponible insuffisant pour ${produit.nom} (${stockDispo} ${produit.unite} disponible).`,
        { status: 422 }
      );
    }

    const prixUnitaire =
      line.tarif === 'gros' ? produit.prixGros : produit.prixDetail;
    const sousTotal = prixUnitaire * qte;
    totalBrut += sousTotal;

    preparedLines.push({
      produitId: produit.id,
      nom: produit.nom,
      quantite: qte,
      tarif: line.tarif === 'gros' ? 'gros' : 'detail',
      prixUnitaire,
      sousTotal,
    });
  }

  const remiseMontant = Math.round((totalBrut * pct) / 100);
  const total = Math.max(0, totalBrut - remiseMontant);

  let paye = total;
  let soldeRestant = 0;
  if (modePaiement === 'credit') {
    paye = Math.max(0, Number(montantPaye || 0));
    if (paye > total) {
      throw new ApiError("L'acompte ne peut pas dépasser le total de la vente (R11).", {
        status: 422,
      });
    }
    soldeRestant = total - paye;
  }

  for (const line of preparedLines) {
    const produit = db.produits.find((p) => p.id === line.produitId);
    produit.stocks[agenceId] = Number(produit.stocks[agenceId]) - line.quantite;
    db.mouvements.unshift({
      id: nextId(db.mouvements),
      produitId: produit.id,
      agenceId: Number(agenceId),
      type: 'sortie',
      motif: 'vente',
      quantite: line.quantite,
      note: `Vente (${modePaiement})`,
      auteur: caissierNom,
      createdAt: new Date().toISOString(),
    });
  }

  const id = nextId(db.ventes);
  const nowIso = new Date().toISOString();
  const vente = {
    id,
    numero: `VNT-2026-${String(id).padStart(3, '0')}`,
    agenceId: Number(agenceId),
    caissierId,
    caissierNom,
    clientId: client?.id || null,
    clientNom: client?.nom || 'Client comptoir',
    modePaiement,
    operateurMomo: modePaiement === 'momo' ? operateurMomo : '',
    referencePaiement: modePaiement === 'momo' ? referencePaiement.trim() : '',
    remisePourcent: pct,
    remiseMontant,
    statut: 'validee',
    totalBrut,
    total,
    montantPaye: paye,
    soldeRestant,
    dateEcheance: modePaiement === 'credit' ? dateEcheance || null : null,
    dateSolde: soldeRestant === 0 ? nowIso : null,
    paiements:
      modePaiement === 'credit' && paye > 0
        ? [
            {
              id: 1,
              montant: paye,
              mode: 'especes',
              reference: 'Acompte caisse',
              date: nowIso,
              auteur: caissierNom,
            },
          ]
        : [],
    lignes: preparedLines,
    motifAnnulation: null,
    annulePar: null,
    annuleAt: null,
    createdAt: nowIso,
  };

  db.ventes.unshift(vente);
  writeMockDb(db);
  return vente;
}

export async function annulerVente(id, { motif, role, auteur }) {
  if (role !== ROLES.ADMIN) {
    throw new ApiError("Seul l'administrateur peut annuler une vente (R16).", {
      status: 403,
    });
  }
  if (!String(motif || '').trim()) {
    throw new ApiError("Le motif d'annulation est obligatoire (R16).", {
      status: 422,
      fieldErrors: { motif: 'Veuillez saisir le motif.' },
    });
  }

  if (!USE_MOCK) {
    const res = await apiFetch(`/api/ventes/${id}/annuler`, {
      method: 'POST',
      body: JSON.stringify({ motif }),
    });
    return mapVente(unwrapItem(res));
  }

  await mockDelay();
  const db = readMockDb();
  const vente = db.ventes.find((v) => v.id === Number(id));
  if (!vente) {
    throw new ApiError('Vente introuvable.', { status: 404 });
  }
  if (vente.statut === 'annulee') {
    throw new ApiError('Cette vente est déjà annulée.', { status: 422 });
  }

  for (const line of vente.lignes) {
    const produit = db.produits.find((p) => p.id === line.produitId);
    if (produit) {
      produit.stocks[vente.agenceId] =
        Number(produit.stocks[vente.agenceId] ?? 0) + line.quantite;
      db.mouvements.unshift({
        id: nextId(db.mouvements),
        produitId: produit.id,
        agenceId: vente.agenceId,
        type: 'entree',
        motif: 'annulation_vente',
        quantite: line.quantite,
        note: `Annulation ${vente.numero} : ${motif.trim()}`,
        auteur,
        createdAt: new Date().toISOString(),
      });
    }
  }

  vente.statut = 'annulee';
  // R17 : annuler une vente a credit annule la dette associee
  if (vente.modePaiement === 'credit') {
    vente.soldeRestant = 0;
  }
  vente.motifAnnulation = motif.trim();
  vente.annulePar = auteur;
  vente.annuleAt = new Date().toISOString();
  writeMockDb(db);
  return vente;
}
