import { USE_MOCK, apiFetch, mockDelay } from '../../lib/api/client';
import { ApiError } from '../../lib/api/errors';
import { nextId, readMockDb, writeMockDb } from '../../lib/api/mockDb';
import { createVente } from '../ventes/api';

export async function listDevis(agenceId) {
  if (!USE_MOCK) {
    return apiFetch(`/api/devis?agence_id=${agenceId || ''}`);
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
    return apiFetch(`/api/devis/${id}`);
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
    return apiFetch('/api/devis', {
      method: 'POST',
      body: JSON.stringify({ agenceId, clientId, dateValidite, lignes }),
    });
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
    return apiFetch(`/api/devis/${devisId}/convertir`, { method: 'POST' });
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
