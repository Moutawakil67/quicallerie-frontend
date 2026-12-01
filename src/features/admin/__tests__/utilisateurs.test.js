import { describe, it, expect, beforeEach } from 'vitest';
import { createUtilisateur, toggleUtilisateurActif } from '../api';
import { login } from '../../auth/api';
import { resetMockDb } from '../../../lib/api/mockDb';

describe('utilisateurs (R1, R2, R8)', () => {
  beforeEach(() => {
    resetMockDb();
  });

  it('cree un caissier puis sa desactivation bloque sa connexion', async () => {
    const user = await createUtilisateur({
      nom: 'Brice Tossou',
      email: 'brice@quincaillerie.bj',
      motDePasse: 'secret123',
      role: 'caissier',
      agenceId: 2,
    });
    expect(user.actif).toBe(true);

    const toggled = await toggleUtilisateurActif(user.id, 1);
    expect(toggled.actif).toBe(false);

    await expect(
      login({ email: 'brice@quincaillerie.bj', motDePasse: 'secret123' })
    ).rejects.toMatchObject({ status: 403 });
  });
});
