import { createContext, useState } from 'react';
import * as authApi from '../features/auth/api';
import { ROLES, can } from '../lib/permissions';
import { DEFAULT_AGENCIES } from '../config/constants';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => authApi.getSavedSession());
  const [activeAgenceId, setActiveAgenceId] = useState(() => {
    const saved = authApi.getSavedSession();
    return saved?.agenceId || 1;
  });

  async function login(credentials) {
    const loggedUser = await authApi.login(credentials);
    setUser(loggedUser);
    setActiveAgenceId(loggedUser.agenceId || 1);
    return loggedUser;
  }

  async function logout() {
    await authApi.logout();
    setUser(null);
  }

  function changeAgence(agenceId) {
    if (!user || user.role !== ROLES.ADMIN) return;
    setActiveAgenceId(Number(agenceId));
  }

  const effectiveAgenceId =
    user?.role === ROLES.ADMIN ? activeAgenceId : user?.agenceId || 1;

  const activeAgence =
    DEFAULT_AGENCIES.find((a) => a.id === effectiveAgenceId) || DEFAULT_AGENCIES[0];

  const value = {
    user,
    isAuthenticated: Boolean(user),
    activeAgenceId: effectiveAgenceId,
    activeAgence,
    changeAgence,
    login,
    logout,
    can: (permission) => can(user?.role, permission),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
