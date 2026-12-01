import { describe, it, expect, beforeEach } from 'vitest';
import {
  enregistrerPaiementDette,
  getClientDetail,
  getTop10Clients,
} from '../api';
import { resetMockDb } from '../../../lib/api/mockDb';

describe('clients & dettes (R11, CDC §7.2)', () => {
  beforeEach(() => {
    resetMockDb();
  });

  it('refuse un paiement superieur au reste du et met a jour le solde sinon (R11)', async () => {
    // Vente 2 a un resteDu de 40 000 FCFA
    await expect(
      enregistrerPaiementDette({
        venteId: 2,
        montant: 45000,
        mode: 'especes',
        auteur: 'Aïcha',
      })
    ).rejects.toMatchObject({ status: 422 });

    const updated = await enregistrerPaiementDette({
      venteId: 2,
      montant: 15000,
      mode: 'momo',
      reference: 'MOMO-1234',
      auteur: 'Aïcha',
    });
    expect(updated.soldeRestant).toBe(25000);

    const fiche = await getClientDetail(2);
    expect(fiche.resteDu).toBe(25000);
  });

  it('retourne le classement top 10 avec les 3 composantes A, B, C', async () => {
    const top = await getTop10Clients(1);
    expect(top.length).toBeGreaterThan(0);
    expect(top[0]).toHaveProperty('critereA');
    expect(top[0]).toHaveProperty('critereB');
    expect(top[0]).toHaveProperty('critereC');
  });
});
