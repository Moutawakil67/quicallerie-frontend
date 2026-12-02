import { USE_MOCK, apiFetch, mockDelay } from '../../lib/api/client';
import { ApiError } from '../../lib/api/errors';
import { mapVente, unwrapItem, unwrapList } from '../../lib/api/mappers';
import { nextId, readMockDb, writeMockDb } from '../../lib/api/mockDb';
import { createVente } from '../ventes/api';

function mapDevis(d) {
  return {
    id: d.id,
    numero: d.numero,
    agenceId: d.agence_id ?? d.agenceId,
    clientId: d.client_id ?? d.clientId,
    clientNom: d.client?.nom ?? d.clientNom ?? 'Client comptoir',
    dateValidite: String(d.date_validite ?? d.dateValidite ?? '').slice(0, 10),
    statut: String(d.statut ?? 'BROUILLON').toLowerCase(),
    total: Number(d.montant_total ?? d.total ?? 0),
    lignes: Array.isArray(d.lignes)
      ? d.lignes.map((l) => ({
          produitId: l.produit_id ?? l.produitId,
          nom: l.produit?.nom ?? l.nom ?? 'Produit',
          quantite: Number(l.quantite ?? 0),
          prixUnitaire: Number(l.prix_unitaire ?? l.prixUnitaire ?? 0),
          sousTotal: Number(l.montant_ligne ?? l.sousTotal ?? 0),
        }))
      : [],
    createdAt: d.date_devis ?? d.created_at ?? d.createdAt,
  };
}

export async function listDevis(agenceId) {
  if (!USE_MOCK) {
    return unwrapList(await apiFetch(`/api/devis?agence_id=${agenceId || ''}`)).map(mapDevis);
  }
  await mockDelay();
  const db = readMockDb();
  const today = new Date().toISOString().slice(0, 10);
  return (db.devis || [])
    .filter((d) => (agenceId ? d.agenceId === Number(agenceId) : true))
    .map((d) => ({
      ...d,
      statut: d.statut === 'valide' && d.dateValidite < today ? 'expire' : d.statut,
    }));
}

export async function getDevis(id) {
  if (!USE_MOCK) {
    return mapDevis(unwrapItem(await apiFetch(`/api/devis/${id}`)));
  }
  await mockDelay();
  const db = readMockDb();
  const item = (db.devis || []).find((d) => d.id === Number(id));
  if (!item) throw new ApiError('Devis introuvable.', { status: 404 });
  return item;
}

// R18 : un devis ne modifie jamais le stock
export async function createDevis({ agenceId, clientId, dateValidite, lignes }) {
  if (!clientId) {
    throw new ApiError('Veuillez sélectionner un client.', { status: 422 });
  }
  if (!lignes || lignes.length === 0) {
    throw new ApiError('Ajoutez au moins un produit au devis.', { status: 422 });
  }

  if (!USE_MOCK) {
    const res = await apiFetch('/api/devis', {
      method: 'POST',
      body: JSON.stringify({
        agence_id: agenceId ? Number(agenceId) : null,
        client_id: Number(clientId),
        date_validite: dateValidite,
        statut: 'VALIDE',
        lignes: lignes.map((l) => ({
          produit_id: Number(l.produitId ?? l.produit_id),
          quantite: Number(l.quantite),
          type_prix: String(l.tarif ?? 'detail').toUpperCase(),
        })),
      }),
    });
    return mapDevis(unwrapItem(res));
  }

  await mockDelay();
  const db = readMockDb();
  const client = db.clients.find((c) => c.id === Number(clientId));
  if (!client) throw new ApiError('Client introuvable.', { status: 422 });

  let total = 0;
  const preparedLines = lignes.map((line) => {
    const produit = db.produits.find((p) => p.id === Number(line.produitId));
    const qte = Number(line.quantite || 1);
    const prixUnitaire =
      line.tarif === 'gros' ? produit.prixGros : produit.prixDetail;
    const sousTotal = prixUnitaire * qte;
    total += sousTotal;
    return {
      produitId: produit.id,
      nom: produit.nom,
      quantite: qte,
      tarif: line.tarif === 'gros' ? 'gros' : 'detail',
      prixUnitaire,
      sousTotal,
    };
  });

  const id = nextId(db.devis || []);
  const defaultValidite = new Date(Date.now() + 14 * 24 * 3600 * 1000)
    .toISOString()
    .slice(0, 10);

  const devis = {
    id,
    numero: `DEV-2026-${String(id).padStart(3, '0')}`,
    agenceId: Number(agenceId),
    clientId: client.id,
    clientNom: client.nom,
    dateValidite: dateValidite || defaultValidite,
    statut: 'valide',
    total,
    lignes: preparedLines,
    createdAt: new Date().toISOString(),
  };

  db.devis = [devis, ...(db.devis || [])];
  writeMockDb(db);
  return devis;
}

export async function convertirDevisEnVente(devisId, { caissierId, caissierNom }) {
  if (!USE_MOCK) {
    return mapVente(unwrapItem(await apiFetch(`/api/devis/${devisId}/convertir`, { method: 'POST' })));
  }

  const db = readMockDb();
  const devis = (db.devis || []).find((d) => d.id === Number(devisId));
  if (!devis) throw new ApiError('Devis introuvable.', { status: 404 });
  if (devis.statut === 'converti') {
    throw new ApiError('Ce devis a déjà été converti en vente.', { status: 422 });
  }

  const vente = await createVente({
    agenceId: devis.agenceId,
    caissierId,
    caissierNom,
    clientId: devis.clientId,
    modePaiement: 'especes',
    lignes: devis.lignes,
  });

  const freshDb = readMockDb();
  const target = freshDb.devis.find((d) => d.id === Number(devisId));
  if (target) {
    target.statut = 'converti';
    target.venteId = vente.id;
    writeMockDb(freshDb);
  }
  return vente;
}
