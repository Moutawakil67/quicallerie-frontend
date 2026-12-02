import { REMISE_PLAFOND_PAR_ROLE } from '../../config/constants';
import { USE_MOCK, apiFetch, mockDelay } from '../../lib/api/client';
import { ApiError } from '../../lib/api/errors';
import { unwrapItem, unwrapList } from '../../lib/api/mappers';
import { nextId, readMockDb, writeMockDb } from '../../lib/api/mockDb';

function mapRemise(r) {
  return {
    id: r.id,
    agenceId: r.agence_id ?? r.agenceId,
    demandeur: r.demandeur?.nom ?? r.demandeur ?? 'Caissier',
    montantRemise: Number(r.montant ?? r.montantRemise ?? 0),
    pourcentage: Number(r.pourcentage ?? 0),
    motif: r.motif || '',
    statut: String(r.statut ?? 'EN_ATTENTE').toLowerCase(),
    traitePar: r.approbateur?.nom ?? r.traitePar ?? null,
    createdAt: r.created_at ?? r.createdAt,
  };
}

export async function listRemises(agenceId) {
  if (!USE_MOCK) {
    const res = await apiFetch(`/api/remises?agence_id=${agenceId || ''}`);
    return unwrapList(res).map(mapRemise);
  }
  await mockDelay();
  const db = readMockDb();
  return (db.remises || []).filter((r) =>
    agenceId ? r.agenceId === Number(agenceId) : true
  );
}

export async function demanderRemise({
  agenceId,
  clientNom = 'Client comptoir',
  demandeur,
  montantBrut,
  pourcentage,
  motif,
}) {
  const pct = Number(pourcentage);
  if (!Number.isFinite(pct) || pct <= 0 || pct > 12) {
    throw new ApiError('Le pourcentage de remise doit être entre 1 % et 12 %.', {
      status: 422,
    });
  }
  if (!String(motif || '').trim()) {
    throw new ApiError('Le motif de remise est obligatoire.', { status: 422 });
  }

  if (!USE_MOCK) {
    const montant = Math.max(1, Math.round((Number(montantBrut || 0) * pct) / 100));
    const res = await apiFetch('/api/remises', {
      method: 'POST',
      body: JSON.stringify({
        agence_id: agenceId ? Number(agenceId) : null,
        montant,
        pourcentage: pct,
        motif,
      }),
    });
    return mapRemise(unwrapItem(res));
  }

  await mockDelay();
  const db = readMockDb();
  const item = {
    id: nextId(db.remises || []),
    agenceId: Number(agenceId),
    clientNom,
    demandeur,
    montantBrut: Number(montantBrut),
    pourcentage: pct,
    montantRemise: Math.round((Number(montantBrut) * pct) / 100),
    motif: motif.trim(),
    statut: 'en_attente',
    traitePar: null,
    createdAt: new Date().toISOString(),
  };
  db.remises = [item, ...(db.remises || [])];
  writeMockDb(db);
  return item;
}

export async function traiterRemise(id, { decision, role, auteur }) {
  const plafond = REMISE_PLAFOND_PAR_ROLE[role] ?? 0;
  if (plafond < 8) {
    throw new ApiError("Droits insuffisants pour approuver une remise (R10).", {
      status: 403,
    });
  }

  if (!USE_MOCK) {
    const action = decision === 'approuvee' || decision === 'approuver' ? 'approuver' : 'refuser';
    return mapRemise(unwrapItem(await apiFetch(`/api/remises/${id}/${action}`, { method: 'POST' })));
  }

  await mockDelay();
  const db = readMockDb();
  const remise = (db.remises || []).find((r) => r.id === Number(id));
  if (!remise) {
    throw new ApiError('Demande introuvable.', { status: 404 });
  }
  if (decision === 'approuvee' && remise.pourcentage > plafond) {
    throw new ApiError(
      `Cette remise (${remise.pourcentage} %) dépasse votre plafond (${plafond} %). Seul l'Admin peut l'approuver.`,
      { status: 403 }
    );
  }

  remise.statut = decision;
  remise.traitePar = auteur;
  writeMockDb(db);
  return remise;
}
