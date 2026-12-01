import { USE_MOCK, apiFetch, mockDelay } from '../../lib/api/client';
import { ApiError } from '../../lib/api/errors';
import { nextId, readMockDb, writeMockDb } from '../../lib/api/mockDb';

export async function listLivraisons(agenceId = null) {
  if (!USE_MOCK) {
    return apiFetch(`/api/livraisons?agence_id=${agenceId || ''}`);
  }
  await mockDelay();
  const db = readMockDb();
  return (db.livraisons || []).filter((l) =>
    agenceId ? l.agenceId === Number(agenceId) : true
  );
}

// R19 : un bon de livraison par vente au maximum
export async function createLivraison({
  venteId,
  adresseChantier,
  chauffeur,
  immatriculation = '',
  fraisLivraison = 0,
}) {
  if (!venteId || !String(adresseChantier || '').trim() || !String(chauffeur || '').trim()) {
    throw new ApiError('Vente, adresse chantier et chauffeur obligatoires.', {
      status: 422,
    });
  }

  if (!USE_MOCK) {
    return apiFetch('/api/livraisons', {
      method: 'POST',
      body: JSON.stringify({
        venteId,
        adresseChantier,
        chauffeur,
        immatriculation,
        fraisLivraison: Number(fraisLivraison || 0),
      }),
    });
  }

  await mockDelay();
  const db = readMockDb();
  const vente = db.ventes.find((v) => v.id === Number(venteId));
  if (!vente || vente.statut !== 'validee') {
    throw new ApiError('Vente valide introuvable.', { status: 404 });
  }

  const existe = (db.livraisons || []).some((l) => l.venteId === vente.id);
  if (existe) {
    throw new ApiError(
      `Un bon de livraison existe déjà pour la vente ${vente.numero} (R19).`,
      { status: 422 }
    );
  }

  const id = nextId(db.livraisons || []);
  const bl = {
    id,
    numero: `BL-2026-${String(id).padStart(3, '0')}`,
    venteId: vente.id,
    venteNumero: vente.numero,
    agenceId: vente.agenceId,
    clientNom: vente.clientNom || 'Client comptoir',
    adresseChantier: adresseChantier.trim(),
    chauffeur: chauffeur.trim(),
    immatriculation: String(immatriculation || '').trim().toUpperCase(),
    fraisLivraison: Math.max(0, Number(fraisLivraison || 0)),
    statut: 'prepare',
    createdAt: new Date().toISOString(),
  };

  db.livraisons = [bl, ...(db.livraisons || [])];
  writeMockDb(db);
  return bl;
}

export async function updateLivraisonStatut(id, statut) {
  if (!USE_MOCK) {
    return apiFetch(`/api/livraisons/${id}/statut`, {
      method: 'PATCH',
      body: JSON.stringify({ statut }),
    });
  }

  await mockDelay();
  const db = readMockDb();
  const bl = (db.livraisons || []).find((l) => l.id === Number(id));
  if (!bl) throw new ApiError('Bon de livraison introuvable.', { status: 404 });
  bl.statut = statut;
  writeMockDb(db);
  return bl;
}
