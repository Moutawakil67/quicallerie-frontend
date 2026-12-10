import { PERTE_RETOUR_TYPES } from '../../config/constants';
import { USE_MOCK, apiFetch, mockDelay } from '../../lib/api/client';
import { ApiError } from '../../lib/api/errors';
import { unwrapItem, unwrapList } from '../../lib/api/mappers';
import { nextId, readMockDb, writeMockDb } from '../../lib/api/mockDb';

const PERTE_RETOUR_TYPE_MAP = {
  perte: 'AUTRE',
  retour_client: 'CLIENT',
  retour_fournisseur: 'FOURNISSEUR',
  casse: 'CASSE',
  vol: 'VOL',
  peremption: 'PEREMPTION',
  autre: 'AUTRE',
  client: 'CLIENT',
  fournisseur: 'FOURNISSEUR',
};

export function normalizePerteRetourType(type) {
  const key = String(type || '').trim().toLowerCase();
  return PERTE_RETOUR_TYPE_MAP[key] || null;
}

function mapPerteRetour(item) {
  if (!item) return null;
  return {
    id: item.id,
    agenceId: item.agence_id ?? item.agenceId,
    type: normalizePerteRetourType(item.type) || String(item.type || '').toUpperCase(),
    produitId: item.produit_id ?? item.produitId,
    produitNom: item.produit?.nom ?? item.produitNom ?? 'Produit',
    quantite: Number(item.quantite ?? 0),
    motif: item.motif || '',
    auteur: item.user?.nom ?? item.auteur ?? 'Agent',
    createdAt: item.date_retour ?? item.created_at ?? item.createdAt,
  };
}

export async function listPertesRetours(agenceId) {
  if (!USE_MOCK) {
    const res = await apiFetch(`/api/pertes-retours?agence_id=${agenceId || ''}`);
    return unwrapList(res).map(mapPerteRetour);
  }
  await mockDelay();
  const db = readMockDb();
  return (db.pertesRetours || [])
    .filter((item) => (agenceId ? item.agenceId === Number(agenceId) : true))
    .map(mapPerteRetour);
}

export async function createPerteRetour({
  agenceId,
  type,
  produitId,
  quantite,
  motif,
  auteur,
}) {
  const normalizedType = normalizePerteRetourType(type);
  const typeInfo = PERTE_RETOUR_TYPES.find((t) => t.value === normalizedType);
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
    return mapPerteRetour(
      unwrapItem(
        await apiFetch('/api/pertes-retours', {
          method: 'POST',
          body: JSON.stringify({
            agence_id: agenceId ? Number(agenceId) : null,
            type: normalizedType,
            produit_id: Number(produitId),
            quantite: qte,
            motif: String(motif).trim(),
          }),
        })
      )
    );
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
    motif: normalizedType,
    quantite: qte,
    note: motif.trim(),
    auteur,
    createdAt: new Date().toISOString(),
  });

  const item = {
    id: nextId(db.pertesRetours || []),
    agenceId: Number(agenceId),
    type: normalizedType,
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
