import { USE_MOCK, apiFetch, mockDelay } from '../../lib/api/client';
import { ApiError } from '../../lib/api/errors';
import { nextId, readMockDb, writeMockDb } from '../../lib/api/mockDb';

export async function listDepenses(agenceId) {
  if (!USE_MOCK) return apiFetch(`/api/depenses?agence_id=${agenceId || ''}`);
  await mockDelay();
  const db = readMockDb();
  return (db.depenses || []).filter((d) =>
    agenceId ? d.agenceId === Number(agenceId) : true
  );
}

export async function createDepense({
  agenceId,
  categorie,
  libelle,
  montant,
  auteur,
  date,
}) {
  const mnt = Number(montant);
  if (!String(libelle || '').trim() || !Number.isFinite(mnt) || mnt <= 0) {
    throw new ApiError('Libellé et montant positif obligatoires.', {
      status: 422,
    });
  }

  if (!USE_MOCK) {
    return apiFetch('/api/depenses', {
      method: 'POST',
      body: JSON.stringify({ agenceId, categorie, libelle, montant: mnt, date }),
    });
  }

  await mockDelay();
  const db = readMockDb();
  const item = {
    id: nextId(db.depenses || []),
    agenceId: Number(agenceId),
    categorie: categorie || 'autre',
    libelle: libelle.trim(),
    montant: mnt,
    auteur,
    date: date || new Date().toISOString().slice(0, 10),
    createdAt: new Date().toISOString(),
  };
  db.depenses = [item, ...(db.depenses || [])];
  writeMockDb(db);
  return item;
}

export async function deleteDepense(id) {
  if (!USE_MOCK) return apiFetch(`/api/depenses/${id}`, { method: 'DELETE' });
  await mockDelay();
  const db = readMockDb();
  db.depenses = (db.depenses || []).filter((d) => d.id !== Number(id));
  writeMockDb(db);
  return { deleted: true };
}

export async function getPrevisionCloture(agenceId, date) {
  const targetDate = date || new Date().toISOString().slice(0, 10);
  if (!USE_MOCK) {
    return apiFetch(`/api/clotures/prevision?agence_id=${agenceId}&date=${targetDate}`);
  }

  await mockDelay();
  const db = readMockDb();
  const deja = (db.clotures || []).find(
    (c) => c.agenceId === Number(agenceId) && c.date === targetDate
  );

  const ventesJour = (db.ventes || []).filter(
    (v) =>
      v.agenceId === Number(agenceId) &&
      v.statut === 'validee' &&
      v.createdAt.slice(0, 10) === targetDate
  );

  const totalEspeces = ventesJour
    .filter((v) => v.modePaiement === 'especes')
    .reduce((s, v) => s + Number(v.total || 0), 0);
  const totalMomo = ventesJour
    .filter((v) => v.modePaiement === 'momo')
    .reduce((s, v) => s + Number(v.total || 0), 0);
  const totalCredit = ventesJour
    .filter((v) => v.modePaiement === 'credit')
    .reduce((s, v) => s + Number(v.total || 0), 0);

  const totalDepenses = (db.depenses || [])
    .filter((d) => d.agenceId === Number(agenceId) && d.date === targetDate)
    .reduce((s, d) => s + Number(d.montant || 0), 0);

  const beneficeNet = totalEspeces + totalMomo - totalDepenses;

  return {
    date: targetDate,
    totalEspeces,
    totalMomo,
    totalCredit,
    totalDepenses,
    beneficeNet,
    dejaCloturee: Boolean(deja),
    clotureExistante: deja || null,
  };
}

// R15 : une seule cloture par agence et par jour ; figee une fois validee
export async function validerCloture({ agenceId, date, auteur }) {
  const targetDate = date || new Date().toISOString().slice(0, 10);
  if (!USE_MOCK) {
    return apiFetch('/api/clotures', {
      method: 'POST',
      body: JSON.stringify({ agenceId, date: targetDate }),
    });
  }

  const prev = await getPrevisionCloture(agenceId, targetDate);
  if (prev.dejaCloturee) {
    throw new ApiError(
      'Une clôture de caisse existe déjà pour cette agence et cette date (R15).',
      { status: 422 }
    );
  }

  const db = readMockDb();
  const agence = db.agences.find((a) => a.id === Number(agenceId));
  const id = nextId(db.clotures || []);
  const cloture = {
    id,
    numero: `CLO-2026-${String(id).padStart(3, '0')}`,
    agenceId: Number(agenceId),
    agenceNom: agence?.nom || 'Agence',
    date: targetDate,
    totalEspeces: prev.totalEspeces,
    totalMomo: prev.totalMomo,
    totalCredit: prev.totalCredit,
    totalDepenses: prev.totalDepenses,
    beneficeNet: prev.beneficeNet,
    auteur,
    figee: true,
    createdAt: new Date().toISOString(),
  };

  db.clotures = [cloture, ...(db.clotures || [])];
  writeMockDb(db);
  return cloture;
}

export async function listClotures(agenceId = null) {
  if (!USE_MOCK) return apiFetch(`/api/clotures?agence_id=${agenceId || ''}`);
  await mockDelay();
  const db = readMockDb();
  return (db.clotures || []).filter((c) =>
    agenceId ? c.agenceId === Number(agenceId) : true
  );
}

export async function getCloture(id) {
  if (!USE_MOCK) return apiFetch(`/api/clotures/${id}`);
  await mockDelay();
  const db = readMockDb();
  const item = (db.clotures || []).find((c) => c.id === Number(id));
  if (!item) throw new ApiError('Rapport de clôture introuvable.', { status: 404 });
  return item;
}
