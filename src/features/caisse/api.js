import { USE_MOCK, apiFetch, mockDelay } from '../../lib/api/client';
import { ApiError } from '../../lib/api/errors';
import { unwrapItem, unwrapList } from '../../lib/api/mappers';
import { nextId, readMockDb, writeMockDb } from '../../lib/api/mockDb';

function mapCloture(c) {
  return {
    id: c.id,
    numero: c.numero || `CLO-${c.id}`,
    agenceId: c.agence_id ?? c.agenceId,
    agenceNom: c.agence?.nom ?? c.agenceNom ?? 'Agence',
    date: String(c.date_cloture ?? c.date ?? '').slice(0, 10),
    totalEspeces: Number(c.total_especes ?? c.totalEspeces ?? 0),
    totalMomo: Number(c.total_mobile_money ?? c.totalMomo ?? 0),
    totalCredit: Number(c.total_credit ?? c.totalCredit ?? 0),
    totalDepenses: Number(c.total_depenses ?? c.totalDepenses ?? 0),
    beneficeNet: Number(c.benefice_net ?? c.beneficeNet ?? 0),
    auteur: c.user?.nom ?? c.auteur ?? '',
    figee: true,
    createdAt: c.created_at ?? c.createdAt,
  };
}

export async function listDepenses(agenceId) {
  if (!USE_MOCK) {
    return unwrapList(await apiFetch(`/api/depenses?agence_id=${agenceId || ''}`)).map((d) => ({
      id: d.id,
      agenceId: d.agence_id ?? d.agenceId,
      categorie: d.categorie || 'autre',
      libelle: d.libelle,
      montant: Number(d.montant ?? 0),
      auteur: d.user?.nom ?? d.auteur ?? '',
      date: String(d.date_depense ?? d.date ?? '').slice(0, 10),
      createdAt: d.created_at ?? d.createdAt,
    }));
  }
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
    return unwrapItem(await apiFetch('/api/depenses', {
      method: 'POST',
      body: JSON.stringify({
        agence_id: agenceId ? Number(agenceId) : null,
        categorie,
        libelle,
        montant: mnt,
        date_depense: date,
      }),
    }));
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
    return mapCloture(unwrapItem(await apiFetch('/api/clotures', {
      method: 'POST',
      body: JSON.stringify({ agence_id: agenceId ? Number(agenceId) : null, date_cloture: targetDate }),
    })));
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
  if (!USE_MOCK) return unwrapList(await apiFetch(`/api/clotures?agence_id=${agenceId || ''}`)).map(mapCloture);
  await mockDelay();
  const db = readMockDb();
  return (db.clotures || []).filter((c) =>
    agenceId ? c.agenceId === Number(agenceId) : true
  );
}

export async function getCloture(id) {
  if (!USE_MOCK) return mapCloture(unwrapItem(await apiFetch(`/api/clotures/${id}`)));
  await mockDelay();
  const db = readMockDb();
  const item = (db.clotures || []).find((c) => c.id === Number(id));
  if (!item) throw new ApiError('Rapport de clôture introuvable.', { status: 404 });
  return item;
}
