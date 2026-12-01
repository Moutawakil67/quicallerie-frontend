import { ROLES } from '../../config/constants';
import { USE_MOCK, apiFetch, mockDelay } from '../../lib/api/client';
import { ApiError } from '../../lib/api/errors';
import {
  getStockDisponible,
  nextId,
  readMockDb,
  writeMockDb,
} from '../../lib/api/mockDb';
import { createVente } from '../ventes/api';

export async function listReservations(agenceId) {
  if (!USE_MOCK) {
    return apiFetch(`/api/reservations?agence_id=${agenceId || ''}`);
  }

  await mockDelay();
  const db = readMockDb();
  const today = new Date().toISOString().slice(0, 10);

  let changed = false;
  for (const r of db.reservations || []) {
    if (r.statut === 'active' && r.expireAt < today) {
      r.statut = 'expiree';
      changed = true;
    }
  }
  if (changed) writeMockDb(db);

  return (db.reservations || []).filter((r) =>
    agenceId ? r.agenceId === Number(agenceId) : true
  );
}

// R12 : duree 7 jours, bloque le stock disponible
export async function createReservation({ agenceId, clientId, produitId, quantite }) {
  const qte = Number(quantite);
  if (!clientId || !produitId || !Number.isFinite(qte) || qte <= 0) {
    throw new ApiError('Client, produit et quantité valide requis.', {
      status: 422,
    });
  }

  if (!USE_MOCK) {
    return apiFetch('/api/reservations', {
      method: 'POST',
      body: JSON.stringify({ agenceId, clientId, produitId, quantite: qte }),
    });
  }

  await mockDelay();
  const db = readMockDb();
  const client = db.clients.find((c) => c.id === Number(clientId));
  const produit = db.produits.find((p) => p.id === Number(produitId));
  if (!client || !produit) {
    throw new ApiError('Client ou produit introuvable.', { status: 404 });
  }

  const stockDispo = getStockDisponible(db, produit.id, agenceId);
  if (qte > stockDispo) {
    throw new ApiError(
      `Stock disponible insuffisant (${stockDispo} ${produit.unite} disponible après réservations en cours).`,
      { status: 422 }
    );
  }

  const id = nextId(db.reservations || []);
  const expireAt = new Date(Date.now() + 7 * 24 * 3600 * 1000)
    .toISOString()
    .slice(0, 10);

  const reservation = {
    id,
    numero: `RES-2026-${String(id).padStart(3, '0')}`,
    agenceId: Number(agenceId),
    clientId: client.id,
    clientNom: client.nom,
    produitId: produit.id,
    produitNom: produit.nom,
    quantite: qte,
    statut: 'active',
    expireAt,
    createdAt: new Date().toISOString(),
  };

  db.reservations = [reservation, ...(db.reservations || [])];
  writeMockDb(db);
  return reservation;
}

export async function libererReservation(id, { role }) {
  if (role !== ROLES.ADMIN && role !== ROLES.RESPONSABLE) {
    throw new ApiError(
      'Seul le Responsable ou l’Administrateur peut libérer une réservation (R12).',
      { status: 403 }
    );
  }

  if (!USE_MOCK) {
    return apiFetch(`/api/reservations/${id}/liberer`, { method: 'POST' });
  }

  await mockDelay();
  const db = readMockDb();
  const res = (db.reservations || []).find((r) => r.id === Number(id));
  if (!res) throw new ApiError('Réservation introuvable.', { status: 404 });
  res.statut = 'annulee';
  writeMockDb(db);
  return res;
}

export async function honorerReservation(id, { caissierId, caissierNom }) {
  if (!USE_MOCK) {
    return apiFetch(`/api/reservations/${id}/honorer`, { method: 'POST' });
  }

  const db = readMockDb();
  const res = (db.reservations || []).find((r) => r.id === Number(id));
  if (!res) throw new ApiError('Réservation introuvable.', { status: 404 });
  if (res.statut !== 'active') {
    throw new ApiError('Cette réservation n’est plus active.', { status: 422 });
  }

  // Libere temporairement le blocage pour permettre la vente
  res.statut = 'honoree';
  writeMockDb(db);

  try {
    return await createVente({
      agenceId: res.agenceId,
      caissierId,
      caissierNom,
      clientId: res.clientId,
      modePaiement: 'especes',
      lignes: [
        { produitId: res.produitId, quantite: res.quantite, tarif: 'detail' },
      ],
    });
  } catch (err) {
    const rollbackDb = readMockDb();
    const target = rollbackDb.reservations.find((r) => r.id === Number(id));
    if (target) {
      target.statut = 'active';
      writeMockDb(rollbackDb);
    }
    throw err;
  }
}
