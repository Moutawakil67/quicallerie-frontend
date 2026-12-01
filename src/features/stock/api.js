import { MOVEMENT_MOTIFS } from '../../config/constants';
import { USE_MOCK, apiFetch, mockDelay } from '../../lib/api/client';
import { ApiError } from '../../lib/api/errors';
import { nextId, readMockDb, writeMockDb } from '../../lib/api/mockDb';

export async function listMouvements(agenceId) {
  if (!USE_MOCK) {
    return apiFetch(`/api/stock/mouvements?agence_id=${agenceId}`);
  }

  await mockDelay();
  const db = readMockDb();
  return db.mouvements
    .filter((m) => (agenceId ? m.agenceId === Number(agenceId) : true))
    .map((m) => ({
      ...m,
      produitNom: db.produits.find((p) => p.id === m.produitId)?.nom || 'Produit',
    }));
}

export async function createMouvement({ produitId, agenceId, motif, quantite, note = '', auteur = '' }) {
  const qte = Number(quantite);
  const motifInfo = MOVEMENT_MOTIFS.find((m) => m.value === motif);
  const fieldErrors = {};

  if (!produitId) fieldErrors.produitId = 'Veuillez sélectionner un produit.';
  if (!motifInfo) fieldErrors.motif = 'Veuillez sélectionner un motif.';
  if (!Number.isFinite(qte) || qte <= 0) {
    fieldErrors.quantite = 'La quantité doit être supérieure à 0.';
  }

  if (Object.keys(fieldErrors).length > 0) {
    throw new ApiError('Formulaire de mouvement invalide.', {
      status: 422,
      fieldErrors,
    });
  }

  if (!USE_MOCK) {
    return apiFetch('/api/stock/mouvements', {
      method: 'POST',
      body: JSON.stringify({ produitId, agenceId, motif, quantite: qte, note }),
    });
  }

  await mockDelay();
  const db = readMockDb();
  const produit = db.produits.find((p) => p.id === Number(produitId));
  if (!produit) {
    throw new ApiError('Produit introuvable.', { status: 404 });
  }

  const currentStock = Number(produit.stocks?.[agenceId] ?? 0);
  if (motifInfo.type === 'sortie' && qte > currentStock) {
    throw new ApiError(
      `Stock insuffisant (${currentStock} ${produit.unite} disponible(s)). Le stock ne peut jamais être négatif (R4).`,
      {
        status: 422,
        fieldErrors: {
          quantite: `Maximum autorisé : ${currentStock} ${produit.unite}`,
        },
      }
    );
  }

  const nextStock =
    motifInfo.type === 'entree' ? currentStock + qte : currentStock - qte;
  produit.stocks[agenceId] = nextStock;

  const mouvement = {
    id: nextId(db.mouvements),
    produitId: produit.id,
    agenceId: Number(agenceId),
    type: motifInfo.type,
    motif,
    quantite: qte,
    note: note.trim(),
    auteur,
    createdAt: new Date().toISOString(),
  };

  db.mouvements.unshift(mouvement);
  writeMockDb(db);
  return mouvement;
}

export async function getAlertesStock(agenceId) {
  if (!USE_MOCK) {
    return apiFetch(`/api/stock/alertes?agence_id=${agenceId}`);
  }

  await mockDelay();
  const db = readMockDb();

  return db.produits
    .filter((p) => p.actif)
    .map((p) => {
      const stockLocal = Number(p.stocks?.[agenceId] ?? 0);
      const autresAgences = db.agences
        .filter((a) => a.id !== Number(agenceId) && Number(p.stocks?.[a.id] ?? 0) > 0)
        .map((a) => ({
          agenceId: a.id,
          agenceNom: a.nom,
          quantite: Number(p.stocks[a.id]),
        }));

      return {
        ...p,
        stockLocal,
        enRupture: stockLocal <= 0,
        stockBas: stockLocal > 0 && stockLocal < p.stockMinimum,
        autresAgences,
      };
    })
    .filter((p) => p.enRupture || p.stockBas);
}
