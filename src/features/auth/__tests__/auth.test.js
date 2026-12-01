import { describe, it, expect, beforeEach } from 'vitest';
import { login } from '../api';
import { resetMockDb } from '../../../lib/api/mockDb';

describe('auth api (R1)', () => {
  beforeEach(() => {
    resetMockDb();
  });

  it('refuse la connexion pour un compte desactive (R1)', async () => {
    await expect(
      login({ email: 'felix@quincaillerie.bj', motDePasse: 'felix123' })
    ).rejects.toMatchObject({ status: 403 });
  });

  it('refuse un mot de passe invalide', async () => {
    await expect(
      login({ email: 'caissier@quincaillerie.bj', motDePasse: 'faux' })
    ).rejects.toMatchObject({ status: 401 });
  });

  it('connecte un utilisateur actif avec son role et son agence', async () => {
    const user = await login({
      email: 'caissier@quincaillerie.bj',
      motDePasse: 'caisse123',
    });
    expect(user.role).toBe('caissier');
    expect(user.agenceId).toBe(1);
  });
});
