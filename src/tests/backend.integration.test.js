import { describe, expect, it } from 'vitest';
import { login, logout } from '../features/auth/api';
import { apiFetch, getStoredToken } from '../lib/api/client';

describe('Intégration Front ↔ Vrai Back (http://127.0.0.1:8000)', () => {
  it('connecte admin@example.com et interroge les endpoints réels', async () => {
    const user = await login({
      email: 'admin@example.com',
      motDePasse: 'admin123',
    });

    expect(user.email).toBe('admin@example.com');
    expect(user.role).toBe('admin');
    expect(getStoredToken()).toBeTruthy();

    const me = await apiFetch('/api/me');
    expect(me.user.email).toBe('admin@example.com');

    const agences = await apiFetch('/api/agences');
    expect(Array.isArray(agences.data)).toBe(true);
    expect(agences.data.length).toBeGreaterThan(0);

    const produits = await apiFetch('/api/produits');
    expect(Array.isArray(produits.data)).toBe(true);

    const dashboard = await apiFetch('/api/dashboard');
    expect(dashboard.data).toHaveProperty('chiffre_affaires');

    await logout();
    expect(getStoredToken()).toBeNull();
  });

  it('refuse un mot de passe incorrect avec 422', async () => {
    await expect(
      login({ email: 'admin@example.com', motDePasse: 'mauvais' })
    ).rejects.toMatchObject({ status: 422 });
  });
});
