import { USE_MOCK, apiFetch, mockDelay } from '../../lib/api/client';
import { ApiError } from '../../lib/api/errors';
import { nextId, readMockDb, writeMockDb } from '../../lib/api/mockDb';
import { classerClientsFidelite } from '../../lib/score';

export function validateClient(data) {
  const errors = {};
  if (!String(data.nom || '').trim()) errors.nom = 'Le nom est obligatoire.';
  if (!String(data.telephone || '').trim()) {
    errors.telephone = 'Le téléphone est obligatoire.';
  }
  return errors;
}

export async function listClients({ search = '', agenceId = null } = {}) {
  if (!USE_MOCK) {
    return apiFetch(`/api/clients?search=${encodeURIComponent(search)}`);
  }

  await mockDelay();
  const db = readMockDb();
  const q = search.trim().toLowerCase();

  return (db.clients || [])
    .filter((c) => (agenceId ? c.agenceId === Number(agenceId) : true))
    .filter((c) =>
      q
        ? c.nom.toLowerCase().includes(q) || c.telephone.toLowerCase().includes(q)
        : true
    )
    .map((c) => {
      const ventesClient = db.ventes.filter(
        (v) => v.clientId === c.id && v.statut === 'validee'
      );
      const resteDu = ventesClient.reduce(
        (sum, v) => sum + Number(v.soldeRestant || 0),
        0
      );
      return {
        ...c,
        nbAchats: ventesClient.length,
        resteDu,
      };
    });
}

export async function createClient(payload) {
  const fieldErrors = validateClient(payload);
  if (Object.keys(fieldErrors).length > 0) {
    throw new ApiError('Veuillez corriger les champs du client.', {
      status: 422,
      fieldErrors,
    });
  }

  if (!USE_MOCK) {
    return apiFetch('/api/clients', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  await mockDelay();
  const db = readMockDb();
  const client = {
    id: nextId(db.clients || []),
    nom: payload.nom.trim(),
    telephone: payload.telephone.trim(),
    adresse: String(payload.adresse || '').trim(),
    type: payload.type || 'particulier',
    agenceId: Number(payload.agenceId || 1),
  };
  db.clients.unshift(client);
  writeMockDb(db);
  return client;
}

export async function getClientDetail(id, agenceId = null) {
  if (!USE_MOCK) {
    return apiFetch(`/api/clients/${id}`);
  }

  await mockDelay();
  const db = readMockDb();
  const client = db.clients.find((c) => c.id === Number(id));
  if (!client) {
    throw new ApiError('Client introuvable.', { status: 404 });
  }

  const ventes = db.ventes.filter((v) => v.clientId === client.id);
  const credits = ventes.filter(
    (v) => v.modePaiement === 'credit' && v.statut === 'validee'
  );

  const totalDettes = credits.reduce((s, v) => s + Number(v.total || 0), 0);
  const totalPaye = credits.reduce((s, v) => s + Number(v.montantPaye || 0), 0);
  const resteDu = credits.reduce((s, v) => s + Number(v.soldeRestant || 0), 0);

  const classement = classerClientsFidelite({
    clients: db.clients,
    ventes: db.ventes,
    agenceId,
  });
  const scoreInfo = classement.find((c) => c.id === client.id) || {
    score: 0,
    critereA: 0,
    critereB: 0,
    critereC: 0,
  };

  return {
    ...client,
    ventes,
    credits,
    totalDettes,
    totalPaye,
    resteDu,
    scoreInfo,
  };
}

export async function enregistrerPaiementDette({
  venteId,
  montant,
  mode = 'especes',
  reference = '',
  auteur = 'Caissier',
}) {
  const pay = Number(montant);
  if (!Number.isFinite(pay) || pay <= 0) {
    throw new ApiError('Le montant du paiement doit être positif.', {
      status: 422,
      fieldErrors: { montant: 'Montant invalide.' },
    });
  }
  if (mode === 'momo' && !String(reference || '').trim()) {
    throw new ApiError('La référence Mobile Money est obligatoire.', {
      status: 422,
      fieldErrors: { reference: 'Référence requise.' },
    });
  }

  if (!USE_MOCK) {
    return apiFetch(`/api/ventes/${venteId}/paiements`, {
      method: 'POST',
      body: JSON.stringify({ montant: pay, mode, reference }),
    });
  }

  await mockDelay();
  const db = readMockDb();
  const vente = db.ventes.find((v) => v.id === Number(venteId));
  if (!vente) {
    throw new ApiError('Facture introuvable.', { status: 404 });
  }
  if (vente.statut !== 'validee' || vente.modePaiement !== 'credit') {
    throw new ApiError('Cette vente ne possède pas de dette active.', {
      status: 422,
    });
  }

  // R11 : un paiement ne peut jamais depasser le reste du
  if (pay > vente.soldeRestant) {
    throw new ApiError(
      `Le paiement (${pay} FCFA) dépasse le reste dû (${vente.soldeRestant} FCFA) (R11).`,
      {
        status: 422,
        fieldErrors: { montant: `Maximum autorisé : ${vente.soldeRestant} FCFA` },
      }
    );
  }

  const nowIso = new Date().toISOString();
  vente.montantPaye = Number(vente.montantPaye || 0) + pay;
  vente.soldeRestant = Number(vente.soldeRestant) - pay;
  if (vente.soldeRestant === 0) {
    vente.dateSolde = nowIso;
  }
  vente.paiements = [
    ...(vente.paiements || []),
    {
      id: nextId(vente.paiements || []),
      montant: pay,
      mode,
      reference: reference.trim(),
      date: nowIso,
      auteur,
    },
  ];

  writeMockDb(db);
  return vente;
}

export async function getTop10Clients(agenceId = null) {
  if (!USE_MOCK) {
    const q = agenceId ? `?agence_id=${agenceId}` : '';
    return apiFetch(`/api/clients/top10${q}`);
  }

  await mockDelay();
  const db = readMockDb();
  return classerClientsFidelite({
    clients: db.clients,
    ventes: db.ventes,
    agenceId,
  }).slice(0, 10);
}
