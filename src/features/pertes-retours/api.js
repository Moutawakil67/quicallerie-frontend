import { PERTE_RETOUR_TYPES } from '../../config/constants';
import { USE_MOCK, apiFetch, mockDelay } from '../../lib/api/client';
import { ApiError } from '../../lib/api/errors';
import { unwrapItem, unwrapList } from '../../lib/api/mappers';
import { nextId, readMockDb, writeMockDb } from '../../lib/api/mockDb';

export async function listPertesRetours(agenceId) {
  if (!USE_MOCK) {
    const res = await apiFetch(`/api/pertes-retours?agence_id=${agenceId || ''}`);
    return unwrapList(res).map((item) => ({
      id: item.id,
      agenceId: item.agence_id ?? item.agenceId,
      type: String(item.type || '').toLowerCase(),
      produitId: item.produit_id ?? item.produitId,
      produitNom: item.produit?.nom ?? item.produitNom ?? 'Produit',
      quantite: Number(item.quantite ?? 0),
      motif: item.motif || '',
      createdAt: item.date_retour ?? item.created_at ?? item.createdAt,
    }));
  }
  await mockDelay();
  const db = readMockDb();
  return (db.pertesRetours || []).filter((item) =>
    agenceId ? item.agenceId === Number(agenceId) : true
  );
}

export async function createPerteRetour({
  agenceId,
  type,
  produitId,
  quantite,
  motif,
  auteur,
}) {
  const typeInfo = PERTE_RETOUR_TYPES.find((t) => t.value === type);
  const qte = Number(quantite);
  if (!typeInfo || !produitId || !Number.isFinite(qte) || qte <= 0) {
    throw new ApiError('Type, produit et quantité valide requis.', {
      status: 422,
    });
  }
  if (!String(motif || '').trim()) {
    throw new ApiError('Le motif est obligatoire.', { status: 422 });
  }

  if (!USE_MOCK) {
    return unwrapItem(await apiFetch('/api/pertes-retours', {
      method: 'POST',
      body: JSON.stringify({
        agence_id: agenceId ? Number(agenceId) : null,
        type,
        produit_id: Number(produitId),
        quantite: qte,
        motif,
      }),
    }));
  }

  await mockDelay();
  const db = readMockDb();
  const prod = db.produits.find((p) => p.id === Number(produitId));
  if (!prod) throw new ApiError('Produit introuvable.', { status: 404 });

  const stockActuel = Number(prod.stocks?.[agenceId] ?? 0);
  if (typeInfo.impact < 0 && qte > stockActuel) {
    throw new ApiError(
      `Stock insuffisant (${stockActuel} ${prod.unite} disponible). Le stock ne peut jamais être négatif (R4).`,
      { status: 422 }
    );
  }

  prod.stocks[agenceId] = stockActuel + typeInfo.impact * qte;
  db.mouvements.unshift({
    id: nextId(db.mouvements),
    produitId: prod.id,
    agenceId: Number(agenceId),
    type: typeInfo.impact > 0 ? 'entree' : 'sortie',
    motif: type,
    quantite: qte,
    note: motif.trim(),
    auteur,
    createdAt: new Date().toISOString(),
  });

  const item = {
    id: nextId(db.pertesRetours || []),
    agenceId: Number(agenceId),
    type,
    produitId: prod.id,
    produitNom: prod.nom,
    quantite: qte,
    motif: motif.trim(),
    auteur,
    createdAt: new Date().toISOString(),
  };

  db.pertesRetours = [item, ...(db.pertesRetours || [])];
  writeMockDb(db);
  return item;
}
