import { ROLES } from '../../config/constants';
import { USE_MOCK, apiFetch, mockDelay } from '../../lib/api/client';
import { ApiError } from '../../lib/api/errors';
import { unwrapItem, unwrapList } from '../../lib/api/mappers';
import {
  getStockDisponible,
  nextId,
  readMockDb,
  writeMockDb,
} from '../../lib/api/mockDb';

function mapTransfert(t) {
  return {
    id: t.id,
    numero: t.numero,
    agenceSourceId: t.agence_source_id ?? t.agenceSourceId,
    agenceSourceNom: t.agence_source?.nom ?? t.agenceSource?.nom ?? t.agenceSourceNom ?? 'Source',
    agenceCibleId: t.agence_destination_id ?? t.agenceCibleId,
    agenceCibleNom: t.agence_destination?.nom ?? t.agenceDestination?.nom ?? t.agenceCibleNom ?? 'Destination',
    produitId: t.produit_id ?? t.produitId,
    produitNom: t.produit?.nom ?? t.produitNom ?? 'Produit',
    quantite: Number(t.quantite ?? 0),
    statut: t.statut === 'EN_ATTENTE' ? 'en_transit' : String(t.statut || '').toLowerCase(),
    creePar: t.initie_par?.nom ?? t.creePar ?? '',
    validePar: t.valide_par?.nom ?? t.validePar ?? null,
    valideAt: t.date_reception ?? t.valideAt ?? null,
    createdAt: t.date_envoi ?? t.created_at ?? t.createdAt,
  };
}

export async function listTransferts(agenceId = null) {
  if (!USE_MOCK) {
    return unwrapList(await apiFetch(`/api/transferts?agence_id=${agenceId || ''}`)).map(mapTransfert);
  }
  await mockDelay();
  const db = readMockDb();
  return (db.transferts || []).filter((t) =>
    agenceId
      ? t.agenceSourceId === Number(agenceId) || t.agenceCibleId === Number(agenceId)
      : true
  );
}

export async function getTransfert(id) {
  if (!USE_MOCK) return mapTransfert(unwrapItem(await apiFetch(`/api/transferts/${id}`)));
  await mockDelay();
  const db = readMockDb();
  const trf = (db.transferts || []).find((t) => t.id === Number(id));
  if (!trf) throw new ApiError('Bon de transfert introuvable.', { status: 404 });
  return trf;
}

// R14 : la creation ne modifie pas le stock
export async function createTransfert({
  agenceSourceId,
  agenceCibleId,
  produitId,
  quantite,
  chauffeur = '',
  immatriculation = '',
  auteur = 'Magasinier',
}) {
  const srcId = Number(agenceSourceId);
  const dstId = Number(agenceCibleId);
  const qte = Number(quantite);

  if (!srcId || !dstId || srcId === dstId) {
    throw new ApiError(
      "L'agence source et l'agence destinataire doivent être différentes.",
      { status: 422 }
    );
  }
  if (!produitId || !Number.isFinite(qte) || qte <= 0) {
    throw new ApiError('Produit et quantité valide requis.', { status: 422 });
  }

  if (!USE_MOCK) {
    return mapTransfert(unwrapItem(await apiFetch('/api/transferts', {
      method: 'POST',
      body: JSON.stringify({
        agence_source_id: srcId,
        agence_destination_id: dstId,
        produit_id: Number(produitId),
        quantite: qte,
      }),
    })));
  }

  await mockDelay();
  const db = readMockDb();
  const src = db.agences.find((a) => a.id === srcId);
  const dst = db.agences.find((a) => a.id === dstId);
  const prod = db.produits.find((p) => p.id === Number(produitId));
  if (!src || !dst || !prod) {
    throw new ApiError('Agence ou produit introuvable.', { status: 404 });
  }

  const dispo = getStockDisponible(db, prod.id, srcId);
  if (qte > dispo) {
    throw new ApiError(
      `Stock disponible insuffisant à ${src.nom} (${dispo} ${prod.unite}).`,
      { status: 422 }
    );
  }

  const id = nextId(db.transferts || []);
  const trf = {
    id,
    numero: `TRF-2026-${String(id).padStart(3, '0')}`,
    agenceSourceId: srcId,
    agenceSourceNom: src.nom,
    agenceCibleId: dstId,
    agenceCibleNom: dst.nom,
    produitId: prod.id,
    produitNom: prod.nom,
    quantite: qte,
    chauffeur: chauffeur.trim(),
    immatriculation: immatriculation.trim().toUpperCase(),
    statut: 'en_transit',
    creePar: auteur,
    validePar: null,
    valideAt: null,
    createdAt: new Date().toISOString(),
  };

  db.transferts = [trf, ...(db.transferts || [])];
  writeMockDb(db);
  return trf;
}

// R14 : seul le responsable destinataire (ou admin) valide ; mouvement de stock a cet instant
export async function validerTransfert(id, { role, agenceId, auteur }) {
  if (role !== ROLES.ADMIN && role !== ROLES.RESPONSABLE) {
    throw new ApiError(
      "Seul le Responsable d'agence destinataire ou l'Admin peut valider ce transfert (R14).",
      { status: 403 }
    );
  }

  if (!USE_MOCK) {
    return mapTransfert(unwrapItem(await apiFetch(`/api/transferts/${id}/valider`, { method: 'POST' })));
  }

  await mockDelay();
  const db = readMockDb();
  const trf = (db.transferts || []).find((t) => t.id === Number(id));
  if (!trf) throw new ApiError('Transfert introuvable.', { status: 404 });
  if (trf.statut !== 'en_transit') {
    throw new ApiError('Ce transfert a déjà été traité.', { status: 422 });
  }
  if (role === ROLES.RESPONSABLE && Number(agenceId) !== trf.agenceCibleId) {
    throw new ApiError(
      "Seul le Responsable de l'agence destinataire peut valider la réception (R14).",
      { status: 403 }
    );
  }

  const prod = db.produits.find((p) => p.id === trf.produitId);
  const stockSrc = Number(prod?.stocks?.[trf.agenceSourceId] ?? 0);
  if (stockSrc < trf.quantite) {
    throw new ApiError(
      `Stock source insuffisant au dépôt expéditeur (${stockSrc} disponible).`,
      { status: 422 }
    );
  }

  prod.stocks[trf.agenceSourceId] = stockSrc - trf.quantite;
  prod.stocks[trf.agenceCibleId] =
    Number(prod.stocks[trf.agenceCibleId] ?? 0) + trf.quantite;

  const nowIso = new Date().toISOString();
  db.mouvements.unshift(
    {
      id: nextId(db.mouvements),
      produitId: prod.id,
      agenceId: trf.agenceSourceId,
      type: 'sortie',
      motif: 'transfert_envoi',
      quantite: trf.quantite,
      note: `Transfert ${trf.numero} vers ${trf.agenceCibleNom}`,
      auteur,
      createdAt: nowIso,
    },
    {
      id: nextId(db.mouvements) + 1,
      produitId: prod.id,
      agenceId: trf.agenceCibleId,
      type: 'entree',
      motif: 'transfert_reception',
      quantite: trf.quantite,
      note: `Réception ${trf.numero} depuis ${trf.agenceSourceNom}`,
      auteur,
      createdAt: nowIso,
    }
  );

  trf.statut = 'valide';
  trf.validePar = auteur;
  trf.valideAt = nowIso;
  writeMockDb(db);
  return trf;
}
