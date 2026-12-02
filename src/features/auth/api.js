import { USE_MOCK, apiFetch, mockDelay, setStoredToken } from '../../lib/api/client';
import { ApiError } from '../../lib/api/errors';
import { readMockDb } from '../../lib/api/mockDb';

const SESSION_KEY = 'quincaillerie_auth_user';

export async function login({ email, motDePasse }) {
  if (!USE_MOCK) {
    const data = await apiFetch('/api/login', {
      method: 'POST',
      body: JSON.stringify({ email, password: motDePasse }),
    });
    const safeUser = {
      id: data.user.id,
      nom: data.user.nom,
      email: data.user.email,
      role: (typeof data.user.role === 'string' ? data.user.role : data.user.role?.code || '').toLowerCase(),
      agenceId: data.user.agence_id ?? data.user.agence?.id ?? null,
      agenceNom: data.user.agence?.nom || 'Direction générale',
      actif: data.user.actif,
    };
    setStoredToken(data.token);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
    }
    return safeUser;
  }

  await mockDelay();
  const db = readMockDb();
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const user = db.utilisateurs.find((u) => u.email.toLowerCase() === normalizedEmail);

  if (!user || user.motDePasse !== motDePasse) {
    throw new ApiError('Email ou mot de passe incorrect.', { status: 401 });
  }

  // R1 : un compte desactive est refuse
  if (!user.actif) {
    throw new ApiError(
      'Compte désactivé par la Direction (R1). Accès suspendu.',
      { status: 403 }
    );
  }

  const agence = db.agences.find((a) => a.id === user.agenceId) || db.agences[0];
  const safeUser = {
    id: user.id,
    nom: user.nom,
    email: user.email,
    role: user.role,
    agenceId: user.agenceId,
    agenceNom: agence?.nom || 'Dépôt principal',
    actif: user.actif,
  };

  setStoredToken(`mock-token-${user.id}`);
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
  }
  return safeUser;
}

export async function logout() {
  if (!USE_MOCK) {
    await apiFetch('/api/logout', { method: 'POST' }).catch(() => {});
  }
  setStoredToken(null);
  if (typeof localStorage !== 'undefined') {
    localStorage.removeItem(SESSION_KEY);
  }
}

export function getSavedSession() {
  if (typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
