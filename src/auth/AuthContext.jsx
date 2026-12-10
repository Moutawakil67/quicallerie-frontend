import { createContext, useCallback, useEffect, useState } from 'react';
import * as authApi from '../features/auth/api';
import {
  buildPlafondsParRole,
  getParametres,
  listAgences,
} from '../features/admin/api';
import { REMISE_PLAFOND_PAR_ROLE } from '../config/constants';
import { USE_MOCK } from '../lib/api/client';
import { ROLES, can } from '../lib/permissions';

const EMPTY_PLAFONDS = { caissier: 0, responsable: 0, admin: 0, magasinier: 0 };

export const AuthContext = createContext(null);

const ACTIVE_AGENCE_STORAGE_KEY = 'quincaillerie_active_agence_id';

function readStoredAgenceId() {
  if (typeof localStorage === 'undefined') return null;
  const raw = localStorage.getItem(ACTIVE_AGENCE_STORAGE_KEY);
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

function writeStoredAgenceId(agenceId) {
  if (typeof localStorage === 'undefined') return;
  if (agenceId) {
    localStorage.setItem(ACTIVE_AGENCE_STORAGE_KEY, String(agenceId));
  } else {
    localStorage.removeItem(ACTIVE_AGENCE_STORAGE_KEY);
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => authApi.getSavedSession());
  const [agences, setAgences] = useState([]);
  const [agencesLoading, setAgencesLoading] = useState(false);
  const [parametres, setParametres] = useState(null);
  const [activeAgenceId, setActiveAgenceId] = useState(() => {
    const saved = authApi.getSavedSession();
    return readStoredAgenceId() || saved?.agenceId || null;
  });

  const refreshAgences = useCallback(async (sessionUser = user) => {
    if (!sessionUser) {
      setAgences([]);
      return [];
    }
    setAgencesLoading(true);
    try {
      const list = await listAgences();
      setAgences(list);
      const actives = list.filter((a) => a.actif);
      const fallbackId = actives[0]?.id ?? list[0]?.id ?? null;

      if (sessionUser.role === ROLES.ADMIN) {
        setActiveAgenceId((prev) => {
          const valid = actives.some((a) => a.id === Number(prev)) || list.some((a) => a.id === Number(prev));
          const nextId = valid && prev ? Number(prev) : fallbackId;
          writeStoredAgenceId(nextId);
          return nextId;
        });
      } else {
        const userAgId = sessionUser.agenceId ?? fallbackId;
        setActiveAgenceId(userAgId);
      }
      return list;
    } catch {
      if (sessionUser.agenceId) {
        const fallback = [{ id: sessionUser.agenceId, nom: sessionUser.agenceNom || 'Mon agence', actif: true }];
        setAgences(fallback);
        return fallback;
      }
      return [];
    } finally {
      setAgencesLoading(false);
    }
  }, [user]);

  const refreshParametres = useCallback(async (sessionUser = user) => {
    if (!sessionUser) {
      setParametres(null);
      return null;
    }
    try {
      const params = await getParametres();
      setParametres(params);
      return params;
    } catch {
      return null;
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      refreshAgences(user);
      refreshParametres(user);
    } else {
      setAgences([]);
      setParametres(null);
    }
  }, [user, refreshAgences, refreshParametres]);

  async function login(credentials) {
    const loggedUser = await authApi.login(credentials);
    setUser(loggedUser);
    const initialAgenceId = loggedUser.agenceId || readStoredAgenceId() || null;
    setActiveAgenceId(initialAgenceId);
    writeStoredAgenceId(initialAgenceId);
    return loggedUser;
  }

  async function logout() {
    await authApi.logout();
    setUser(null);
    setAgences([]);
    setParametres(null);
    setActiveAgenceId(null);
    writeStoredAgenceId(null);
  }

  function changeAgence(agenceId) {
    if (!user || user.role !== ROLES.ADMIN) return;
    const nextId = Number(agenceId);
    if (!Number.isFinite(nextId) || nextId <= 0) return;
    setActiveAgenceId(nextId);
    writeStoredAgenceId(nextId);
  }

  const activeAgences = agences.filter((a) => a.actif);
  const effectiveAgenceId =
    user?.role === ROLES.ADMIN
      ? activeAgenceId ?? activeAgences[0]?.id ?? agences[0]?.id ?? null
      : user?.agenceId ?? activeAgences[0]?.id ?? null;

  const activeAgence =
    agences.find((a) => a.id === effectiveAgenceId) ||
    (user?.agenceNom && effectiveAgenceId
      ? { id: effectiveAgenceId, nom: user.agenceNom, actif: true }
      : null);

  const remisePlafonds = parametres
    ? buildPlafondsParRole(parametres)
    : USE_MOCK
      ? REMISE_PLAFOND_PAR_ROLE
      : EMPTY_PLAFONDS;

  const value = {
    user,
    isAuthenticated: Boolean(user),
    agences,
    activeAgences,
    agencesLoading,
    refreshAgences,
    parametres,
    remisePlafonds,
    refreshParametres,
    activeAgenceId: effectiveAgenceId,
    activeAgence,
    changeAgence,
    login,
    logout,
    can: (permission) => can(user?.role, permission),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
