import { USE_MOCK, apiFetch, mockDelay } from '../../lib/api/client';
import { ApiError } from '../../lib/api/errors';
import { nextId, readMockDb, writeMockDb } from '../../lib/api/mockDb';

export async function listFournisseurs() {
  if (!USE_MOCK) return apiFetch('/api/fournisseurs');
  await mockDelay();
  return readMockDb().fournisseurs || [];
}

export async function createFournisseur(payload) {
  if (!String(payload.nom || '').trim() || !String(payload.telephone || '').trim()) {
    throw new ApiError('Nom et téléphone du fournisseur obligatoires.', {
      status: 422,
    });
  }

  if (!USE_MOCK) {
    return apiFetch('/api/fournisseurs', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  await mockDelay();
  const db = readMockDb();
  const item = {
    id: nextId(db.fournisseurs || []),
    nom: payload.nom.trim(),
    telephone: payload.telephone.trim(),
    email: String(payload.email || '').trim(),
    ville: String(payload.ville || '').trim(),
    produitsFournis: String(payload.produitsFournis || '').trim(),
  };
  db.fournisseurs = [item, ...(db.fournisseurs || [])];
  writeMockDb(db);
  return item;
}

export async function listCommandes(agenceId) {
  if (!USE_MOCK) {
    return apiFetch(`/api/commandes?agence_id=${agenceId || ''}`);
  }
  await mockDelay();
  const db = readMockDb();
  return (db.commandes || []).filter((c) =>
    agenceId ? c.agenceId === Number(agenceId) : true
  );
}

export async function getCommande(id) {
  if (!USE_MOCK) return apiFetch(`/api/commandes/${id}`);
  await mockDelay();
  const db = readMockDb();
  const cmd = (db.commandes || []).find((c) => c.id === Number(id));
  if (!cmd) throw new ApiError('Commande introuvable.', { status: 404 });
  return cmd;
}

export async function createCommande({ agenceId, fournisseurId, lignes }) {
  if (!fournisseurId || !lignes || lignes.length === 0) {
    throw new ApiError('Sélectionnez un fournisseur et au moins un article.', {
      status: 422,
    });
  }

  if (!USE_MOCK) {
    return apiFetch('/api/commandes', {
      method: 'POST',
      body: JSON.stringify({ agenceId, fournisseurId, lignes }),
    });
  }

  await mockDelay();
  const db = readMockDb();
  const fournisseur = db.fournisseurs.find((f) => f.id === Number(fournisseurId));
  if (!fournisseur) throw new ApiError('Fournisseur introuvable.', { status: 404 });

  let total = 0;
  const preparedLines = lignes.map((l) => {
    const prod = db.produits.find((p) => p.id === Number(l.produitId));
    const qte = Number(l.quantiteCommandee || 1);
    const prix = Number(l.prixAchat || prod.prixGros);
    total += qte * prix;
    return {
      produitId: prod.id,
      nom: prod.nom,
      quantiteCommandee: qte,
      quantiteRecue: 0,
      prixAchat: prix,
    };
  });

  const id = nextId(db.commandes || []);
  const cmd = {
    id,
    numero: `CMD-2026-${String(id).padStart(3, '0')}`,
    agenceId: Number(agenceId),
    fournisseurId: fournisseur.id,
    fournisseurNom: fournisseur.nom,
    statut: 'en_attente',
    total,
    lignes: preparedLines,
    createdAt: new Date().toISOString(),
  };

  db.commandes = [cmd, ...(db.commandes || [])];
  writeMockDb(db);
  return cmd;
}

// R13 : reception augmente le stock dans la meme transaction
export async function receptionnerCommande(commandeId, { receptions, auteur }) {
  if (!USE_MOCK) {
    return apiFetch(`/api/commandes/${commandeId}/reception`, {
      method: 'POST',
      body: JSON.stringify({ receptions }),
    });
  }

  await mockDelay();
  const db = readMockDb();
  const cmd = (db.commandes || []).find((c) => c.id === Number(commandeId));
  if (!cmd) throw new ApiError('Commande introuvable.', { status: 404 });

  let totalRecuMaintenant = 0;

  for (const rec of receptions) {
    const qte = Number(rec.quantiteRecue || 0);
    if (qte <= 0) continue;

    const line = cmd.lignes.find((l) => l.produitId === Number(rec.produitId));
    if (!line) continue;

    const restant = line.quantiteCommandee - line.quantiteRecue;
    if (qte > restant) {
      throw new ApiError(
        `Quantité reçue (${qte}) supérieure au restant commandé (${restant}) pour ${line.nom}.`,
        { status: 422 }
      );
    }

    line.quantiteRecue += qte;
    totalRecuMaintenant += qte;

    const prod = db.produits.find((p) => p.id === line.produitId);
    if (prod) {
      prod.stocks[cmd.agenceId] = Number(prod.stocks[cmd.agenceId] ?? 0) + qte;
      db.mouvements.unshift({
        id: nextId(db.mouvements),
        produitId: prod.id,
        agenceId: cmd.agenceId,
        type: 'entree',
        motif: 'approvisionnement',
        quantite: qte,
        note: `Réception ${cmd.numero}`,
        auteur,
        createdAt: new Date().toISOString(),
      });
    }
  }

  if (totalRecuMaintenant === 0) {
    throw new ApiError('Saisissez au moins une quantité reçue > 0.', {
      status: 422,
    });
  }

  const allDelivered = cmd.lignes.every(
    (l) => l.quantiteRecue >= l.quantiteCommandee
  );
  cmd.statut = allDelivered ? 'totalement_livree' : 'partiellement_livree';

  writeMockDb(db);
  return cmd;
}
