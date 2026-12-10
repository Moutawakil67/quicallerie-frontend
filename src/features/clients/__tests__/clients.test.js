import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  enregistrerPaiementDette,
  getClientDetail,
  getTop10Clients,
} from '../api';
import { resetMockDb } from '../../../lib/api/mockDb';

describe('clients & dettes (R11, CDC §7.2)', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    resetMockDb();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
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

  it('retourne le classement top 10 depuis GET /api/clients/top10 avec A, B, C, montantTotal et frequence', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        data: [
          {
            client_id: 7,
            nom: 'BTP Horizons',
            telephone: '97001122',
            type: 'ENTREPRENEUR',
            montant_total: 1250000,
            frequence: 8,
            composante_a: 100,
            composante_b: 80,
            composante_c: 100,
            score: 94,
          },
        ],
      }),
    });

    const top = await getTop10Clients(1);
    expect(globalThis.fetch).toHaveBeenCalledWith(
      expect.stringMatching(/\/api\/clients\/top10\?agence_id=1$/),
      expect.any(Object)
    );
    expect(top[0]).toMatchObject({
      id: 7,
      nom: 'BTP Horizons',
      montantTotal: 1250000,
      frequence: 8,
      critereA: 100,
      critereB: 80,
      critereC: 100,
      score: 94,
    });
  });
});
