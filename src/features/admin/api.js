import { ROLES } from '../../config/constants';
import { USE_MOCK, apiFetch, mockDelay } from '../../lib/api/client';
import { ApiError } from '../../lib/api/errors';
import { unwrapItem, unwrapList, mapAgence } from '../../lib/api/mappers';
import { nextId, readMockDb, writeMockDb } from '../../lib/api/mockDb';

const ROLE_TO_ID = { admin: 1, responsable: 2, caissier: 3, magasinier: 4 };

function mapUser(u) {
  return {
    id: u.id,
    nom: u.nom,
    email: u.email,
    role: (typeof u.role === 'string' ? u.role : u.role?.code || '').toLowerCase(),
    agenceId: u.agence?.id ?? u.agence_id ?? null,
    agenceNom: u.agence?.nom || 'Direction',
    actif: Boolean(u.actif ?? true),
  };
}

export function validateUtilisateur(data, isEdit = false) {
  const errors = {};
  if (!String(data.nom || '').trim()) {
    errors.nom = 'Le nom complet est obligatoire.';
  }
  if (!String(data.email || '').trim() || !String(data.email).includes('@')) {
    errors.email = 'Adresse email invalide.';
  }
  if (!isEdit && String(data.motDePasse || '').length < 6) {
    errors.motDePasse = 'Le mot de passe doit contenir au moins 6 caractères.';
  }
  if (!Object.values(ROLES).includes(data.role)) {
    errors.role = 'Rôle invalide.';
  }
  if (!data.agenceId) {
    errors.agenceId = 'Veuillez sélectionner une agence.';
  }
  return errors;
}

export async function listUtilisateurs() {
  if (!USE_MOCK) return unwrapList(await apiFetch('/api/utilisateurs')).map(mapUser);
  await mockDelay();
  const db = readMockDb();
  return db.utilisateurs.map((u) => ({
    id: u.id,
    nom: u.nom,
    email: u.email,
    role: u.role,
    agenceId: u.agenceId,
    agenceNom: db.agences.find((a) => a.id === u.agenceId)?.nom || '—',
    actif: u.actif,
  }));
}

export async function createUtilisateur(payload) {
  const fieldErrors = validateUtilisateur(payload, false);
  if (Object.keys(fieldErrors).length > 0) {
    throw new ApiError('Formulaire utilisateur invalide.', {
      status: 422,
      fieldErrors,
    });
  }

  if (!USE_MOCK) {
    return mapUser(unwrapItem(await apiFetch('/api/utilisateurs', {
      method: 'POST',
      body: JSON.stringify({
        nom: payload.nom,
        email: payload.email,
        password: payload.motDePasse || payload.password,
        role_id: payload.role_id ?? ROLE_TO_ID[String(payload.role || '').toLowerCase()] ?? 3,
        agence_id: payload.agenceId ? Number(payload.agenceId) : null,
      }),
    })));
  }

  await mockDelay();
  const db = readMockDb();
  const email = payload.email.trim().toLowerCase();
  if (db.utilisateurs.some((u) => u.email.toLowerCase() === email)) {
    throw new ApiError('Cet email est déjà utilisé.', {
      status: 422,
      fieldErrors: { email: 'Email déjà enregistré.' },
    });
  }

  const user = {
    id: nextId(db.utilisateurs),
    nom: payload.nom.trim(),
    email,
    motDePasse: payload.motDePasse,
    role: payload.role,
    agenceId: Number(payload.agenceId),
    actif: true,
  };
  db.utilisateurs.push(user);
  writeMockDb(db);
  return user;
}

export async function updateUtilisateur(id, payload) {
  const fieldErrors = validateUtilisateur(payload, true);
  if (Object.keys(fieldErrors).length > 0) {
    throw new ApiError('Formulaire utilisateur invalide.', {
      status: 422,
      fieldErrors,
    });
  }

  if (!USE_MOCK) {
    return mapUser(unwrapItem(await apiFetch(`/api/utilisateurs/${id}`, {
      method: 'PUT',
      body: JSON.stringify({
        nom: payload.nom,
        email: payload.email,
        ...(payload.motDePasse ? { password: payload.motDePasse } : {}),
        role_id: payload.role_id ?? ROLE_TO_ID[String(payload.role || '').toLowerCase()] ?? 3,
        agence_id: payload.agenceId ? Number(payload.agenceId) : null,
      }),
    })));
  }

  await mockDelay();
  const db = readMockDb();
  const user = db.utilisateurs.find((u) => u.id === Number(id));
  if (!user) throw new ApiError('Utilisateur introuvable.', { status: 404 });

  const email = payload.email.trim().toLowerCase();
  if (db.utilisateurs.some((u) => u.id !== user.id && u.email.toLowerCase() === email)) {
    throw new ApiError('Cet email est déjà utilisé.', {
      status: 422,
      fieldErrors: { email: 'Email déjà enregistré.' },
    });
  }

  user.nom = payload.nom.trim();
  user.email = email;
  user.role = payload.role;
  user.agenceId = Number(payload.agenceId);
  if (payload.motDePasse) user.motDePasse = payload.motDePasse;

  writeMockDb(db);
  return user;
}

export async function toggleUtilisateurActif(id, currentUserId) {
  if (Number(id) === Number(currentUserId)) {
    throw new ApiError('Vous ne pouvez pas désactiver votre propre compte.', {
      status: 422,
    });
  }
  if (!USE_MOCK) {
    return mapUser(unwrapItem(await apiFetch(`/api/utilisateurs/${id}/toggle`, { method: 'PATCH' })));
  }
  await mockDelay();
  const db = readMockDb();
  const user = db.utilisateurs.find((u) => u.id === Number(id));
  if (!user) throw new ApiError('Utilisateur introuvable.', { status: 404 });
  user.actif = !user.actif;
  writeMockDb(db);
  return user;
}

// --- Agences (Écrans 33a / 33b, R8) ---
export function validateAgence(data) {
  const errors = {};
  if (!String(data?.nom || '').trim()) {
    errors.nom = "Le nom de l'agence est obligatoire.";
  }
  if (!String(data?.ville || '').trim()) {
    errors.ville = 'La ville est obligatoire.';
  }
  return errors;
}

export async function listAgences() {
  if (!USE_MOCK) return unwrapList(await apiFetch('/api/agences')).map(mapAgence);
  await mockDelay();
  return (readMockDb().agences || []).map(mapAgence);
}

export async function getAgence(id) {
  if (!USE_MOCK) return mapAgence(unwrapItem(await apiFetch(`/api/agences/${id}`)));
  await mockDelay();
  const agence = (readMockDb().agences || []).find((a) => a.id === Number(id));
  if (!agence) throw new ApiError('Agence introuvable.', { status: 404 });
  return mapAgence(agence);
}

export async function createAgence(payload) {
  const fieldErrors = validateAgence(payload);
  if (Object.keys(fieldErrors).length > 0) {
    throw new ApiError('Nom et ville obligatoires.', { status: 422, fieldErrors });
  }
  if (!USE_MOCK) {
    return mapAgence(
      unwrapItem(
        await apiFetch('/api/agences', {
          method: 'POST',
          body: JSON.stringify({
            nom: payload.nom.trim(),
            ville: payload.ville.trim(),
            adresse: String(payload.adresse || '').trim() || null,
            telephone: String(payload.telephone || '').trim() || null,
            ...(payload.code ? { code: String(payload.code).trim() } : {}),
          }),
        })
      )
    );
  }
  await mockDelay();
  const db = readMockDb();
  const agence = {
    id: nextId(db.agences || []),
    nom: payload.nom.trim(),
    ville: payload.ville.trim(),
    adresse: String(payload.adresse || '').trim(),
    telephone: String(payload.telephone || '').trim(),
    actif: true,
  };
  db.agences.push(agence);
  writeMockDb(db);
  return mapAgence(agence);
}

export async function updateAgence(id, payload) {
  const fieldErrors = validateAgence(payload);
  if (Object.keys(fieldErrors).length > 0) {
    throw new ApiError('Nom et ville obligatoires.', { status: 422, fieldErrors });
  }
  if (!USE_MOCK) {
    return mapAgence(
      unwrapItem(
        await apiFetch(`/api/agences/${id}`, {
          method: 'PUT',
          body: JSON.stringify({
            nom: payload.nom.trim(),
            ville: payload.ville.trim(),
            adresse: String(payload.adresse || '').trim() || null,
            telephone: String(payload.telephone || '').trim() || null,
            ...(payload.code ? { code: String(payload.code).trim() } : {}),
          }),
        })
      )
    );
  }
  await mockDelay();
  const db = readMockDb();
  const agence = db.agences.find((a) => a.id === Number(id));
  if (!agence) throw new ApiError('Agence introuvable.', { status: 404 });
  agence.nom = payload.nom.trim();
  agence.ville = payload.ville.trim();
  agence.adresse = String(payload.adresse || '').trim();
  agence.telephone = String(payload.telephone || '').trim();
  writeMockDb(db);
  return mapAgence(agence);
}

export async function desactiverAgence(id) {
  if (!USE_MOCK) {
    return mapAgence(
      unwrapItem(await apiFetch(`/api/agences/${id}/desactiver`, { method: 'PATCH' }))
    );
  }
  await mockDelay();
  const db = readMockDb();
  const agence = db.agences.find((a) => a.id === Number(id));
  if (!agence) throw new ApiError('Agence introuvable.', { status: 404 });
  agence.actif = false;
  writeMockDb(db);
  return mapAgence(agence);
}

export async function toggleAgenceActif(id) {
  if (!USE_MOCK) {
    return mapAgence(
      unwrapItem(await apiFetch(`/api/agences/${id}/toggle`, { method: 'PATCH' }))
    );
  }
  await mockDelay();
  const db = readMockDb();
  const agence = db.agences.find((a) => a.id === Number(id));
  if (!agence) throw new ApiError('Agence introuvable.', { status: 404 });
  agence.actif = !agence.actif;
  writeMockDb(db);
  return mapAgence(agence);
}

// --- Paramètres généraux (Écran 35) ---
export function buildPlafondsParRole(parametres) {
  return {
    caissier: Number(parametres?.plafondRemiseCaissier ?? 3),
    responsable: Number(parametres?.plafondRemiseResponsable ?? 8),
    admin: Number(parametres?.plafondRemiseAdmin ?? 12),
    magasinier: Number(parametres?.plafondRemiseMagasinier ?? 0),
  };
}

export async function getParametres() {
  if (!USE_MOCK) {
    const raw = await apiFetch('/api/parametres');
    const list = unwrapList(raw);
    const byKey =
      list.length > 0
        ? Object.fromEntries(
            list.map((p) => [String(p.cle || '').toLowerCase(), p.valeur])
          )
        : Object.fromEntries(
            Object.entries(unwrapItem(raw) || {}).map(([k, v]) => [
              String(k).toLowerCase(),
              v,
            ])
          );
    return {
      nomEntreprise: byKey['entreprise.nom'] ?? byKey['nom_entreprise'] ?? '',
      ifu: byKey['entreprise.ifu'] ?? byKey['ifu'] ?? '',
      rccm: byKey['entreprise.rccm'] ?? byKey['rccm'] ?? '',
      tvaTaux: Number(byKey['tva.taux'] ?? byKey['tva_taux'] ?? 18),
      dureeReservationJours: Number(
        byKey['reservation.duree_jours'] ?? byKey['duree_reservation_jours'] ?? 7
      ),
      plafondRemiseCaissier: Number(
        byKey['remise.plafond.caissier'] ?? byKey['plafond_remise_caissier'] ?? 3
      ),
      plafondRemiseResponsable: Number(
        byKey['remise.plafond.responsable'] ??
          byKey['plafond_remise_responsable'] ??
          8
      ),
      plafondRemiseAdmin: Number(
        byKey['remise.plafond.admin'] ?? byKey['plafond_remise_admin'] ?? 12
      ),
      plafondRemiseMagasinier: Number(
        byKey['remise.plafond.magasinier'] ??
          byKey['plafond_remise_magasinier'] ??
          0
      ),
    };
  }
  await mockDelay();
  return readMockDb().parametres;
}

export async function updateParametres(payload) {
  if (!USE_MOCK) {
    return apiFetch('/api/parametres', {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  }
  await mockDelay();
  const db = readMockDb();
  db.parametres = {
    ...db.parametres,
    ...payload,
    tvaTaux: Number(payload.tvaTaux ?? 18),
    dureeReservationJours: Number(payload.dureeReservationJours ?? 7),
    plafondRemiseCaissier: Number(payload.plafondRemiseCaissier ?? 3),
    plafondRemiseResponsable: Number(payload.plafondRemiseResponsable ?? 8),
    plafondRemiseAdmin: Number(payload.plafondRemiseAdmin ?? 12),
  };
  writeMockDb(db);
  return db.parametres;
}
