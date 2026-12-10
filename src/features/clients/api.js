import { USE_MOCK, apiFetch, mockDelay } from '../../lib/api/client';
import { ApiError } from '../../lib/api/errors';
import { mapVente, unwrapItem, unwrapList } from '../../lib/api/mappers';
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

export async function listClients({ search = '', agenceId = null, withStats = true } = {}) {
  if (!USE_MOCK) {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (agenceId) params.set('agence_id', String(agenceId));
    const qs = params.toString();
    const res = await apiFetch(`/api/clients${qs ? `?${qs}` : ''}`);
    const clients = unwrapList(res).map((c) => {
      const nbAchatsRaw = c.nb_achats ?? c.nbAchats ?? c.ventes_count;
      const resteDuRaw = c.reste_du ?? c.resteDu;
      return {
        ...c,
        type: String(c.type || 'PARTICULIER').toLowerCase(),
        nbAchats: nbAchatsRaw != null ? Number(nbAchatsRaw) : null,
        resteDu: resteDuRaw != null ? Number(resteDuRaw) : null,
      };
    });

    if (!withStats) {
      return clients.map((c) => ({
        ...c,
        nbAchats: c.nbAchats ?? 0,
        resteDu: c.resteDu ?? 0,
      }));
    }

    const agenceQuery = agenceId ? `?agence_id=${encodeURIComponent(String(agenceId))}` : '';

    return Promise.all(
      clients.map(async (c) => {
        if (c.nbAchats != null && c.resteDu != null) {
          return c;
        }

        const [dettesRes, histRes] = await Promise.all([
          c.resteDu == null
            ? apiFetch(`/api/clients/${c.id}/dettes${agenceQuery}`).catch(() => null)
            : Promise.resolve(null),
          c.nbAchats == null || agenceId != null
            ? apiFetch(`/api/clients/${c.id}/historique${agenceQuery}`).catch(() => null)
            : Promise.resolve(null),
        ]);

        const rawVentes = unwrapItem(histRes)?.ventes;
        const allVentes = Array.isArray(rawVentes)
          ? rawVentes.map(mapVente).filter((v) => v && v.statut === 'validee')
          : null;
        const ventesAgence =
          allVentes && agenceId != null
            ? allVentes.filter((v) => v.agenceId == null || v.agenceId === Number(agenceId))
            : allVentes;

        const nbAchats =
          c.nbAchats ?? (ventesAgence ? ventesAgence.length : 0);

        let resteDu = c.resteDu;
        if (resteDu == null) {
          const dettes = unwrapItem(dettesRes) || {};
          const dettesList = Array.isArray(dettes.ventes)
            ? dettes.ventes
            : Array.isArray(dettes.credits)
              ? dettes.credits
              : null;

          if (dettesList) {
            const scoped =
              agenceId != null
                ? dettesList.filter(
                    (v) =>
                      (v.agence_id ?? v.agenceId) == null ||
                      Number(v.agence_id ?? v.agenceId) === Number(agenceId)
                  )
                : dettesList;
            resteDu = scoped.reduce((sum, v) => {
              const direct = v.reste_du ?? v.solde_restant ?? v.soldeRestant;
              if (direct != null) return sum + Number(direct);
              const total = Number(v.montant_total ?? v.total ?? 0);
              const paye = Number(v.montant_paye ?? v.montantPaye ?? 0);
              return sum + Math.max(0, total - paye);
            }, 0);
          } else if (allVentes && agenceId != null) {
            const creditsAll = allVentes.filter((v) => v.modePaiement === 'credit');
            const creditsAgence = ventesAgence.filter((v) => v.modePaiement === 'credit');
            if (creditsAll.length > 0 && creditsAgence.length === 0) {
              resteDu = 0;
            } else if (
              creditsAll.length > creditsAgence.length &&
              creditsAll.some((v) => v.paiements.length > 0)
            ) {
              resteDu = creditsAgence.reduce((sum, v) => sum + Number(v.soldeRestant || 0), 0);
            } else {
              resteDu = Number(dettes.reste_du ?? dettes.resteDu ?? 0);
            }
          } else {
            resteDu = Number(dettes.reste_du ?? dettes.resteDu ?? 0);
          }
        }

        return {
          ...c,
          nbAchats,
          resteDu,
        };
      })
    );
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
        (v) =>
          v.clientId === c.id &&
          v.statut === 'validee' &&
          (agenceId ? v.agenceId === Number(agenceId) : true)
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
    const res = await apiFetch('/api/clients', {
      method: 'POST',
      body: JSON.stringify({
        nom: payload.nom,
        telephone: payload.telephone,
        adresse: payload.adresse,
        type: String(payload.type || 'particulier').toUpperCase(),
      }),
    });
    return unwrapItem(res);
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
    const classementQuery = agenceId ? `?agence_id=${agenceId}&limit=100` : '?limit=100';
    const [clientRes, histRes, dettesRes, classementRes] = await Promise.all([
      apiFetch(`/api/clients/${id}`),
      apiFetch(`/api/clients/${id}/historique`),
      apiFetch(`/api/clients/${id}/dettes`).catch(() => ({
        data: { total_dettes: 0, total_paye: 0, reste_du: 0 },
      })),
      apiFetch(`/api/clients/classement${classementQuery}`).catch(() => ({ data: [] })),
    ]);
    const client = unwrapItem(clientRes);
    const ventes = (unwrapItem(histRes)?.ventes || []).map(mapVente);
    const dettes = unwrapItem(dettesRes) || {};
    const scoreRow = unwrapList(classementRes).find(
      (c) => Number(c.client_id ?? c.id) === Number(id)
    );
    return {
      ...client,
      type: String(client.type || 'PARTICULIER').toLowerCase(),
      ventes,
      credits: ventes.filter((v) => v.modePaiement === 'credit' && v.statut === 'validee'),
      totalDettes: Number(dettes.total_dettes ?? 0),
      totalPaye: Number(dettes.total_paye ?? 0),
      resteDu: Number(dettes.reste_du ?? 0),
      scoreInfo: {
        score: Number(scoreRow?.score ?? 0),
        critereA: Number(scoreRow?.composante_a ?? 0),
        critereB: Number(scoreRow?.composante_b ?? 0),
        critereC: Number(scoreRow?.composante_c ?? 0),
      },
    };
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
    return unwrapItem(await apiFetch(`/api/ventes/${venteId}/paiements`, {
      method: 'POST',
      body: JSON.stringify({
        montant: pay,
        mode: mode === 'momo' ? 'MOBILE_MONEY' : 'ESPECES',
        reference: reference || null,
      }),
    }));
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
  const params = new URLSearchParams();
  if (agenceId) params.set('agence_id', agenceId);
  const qs = params.toString();
  const res = await apiFetch(`/api/clients/top10${qs ? `?${qs}` : ''}`);
  return unwrapList(res).map((c) => ({
    id: c.client_id ?? c.id,
    nom: c.nom,
    telephone: c.telephone || '',
    type: String(c.type || 'PARTICULIER').toLowerCase(),
    montantTotal: Number(c.montant_total ?? c.montantTotal ?? 0),
    frequence: Number(c.frequence ?? 0),
    critereA: Number(c.composante_a ?? c.critereA ?? 0),
    critereB: Number(c.composante_b ?? c.critereB ?? 0),
    critereC: Number(c.composante_c ?? c.critereC ?? 0),
    score: Number(c.score ?? 0),
  }));
}
