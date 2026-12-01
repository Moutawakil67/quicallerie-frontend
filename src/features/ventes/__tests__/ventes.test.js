import { describe, it, expect, beforeEach } from 'vitest';
import { annulerVente, createVente } from '../api';
import { getProduit } from '../../produits/api';
import { resetMockDb } from '../../../lib/api/mockDb';

describe('ventes (R4, R6, R16)', () => {
  beforeEach(() => {
    resetMockDb();
  });

  it('decremente le stock a la vente puis le restaure a l annulation (R6)', async () => {
    const avant = await getProduit(1);
    const stockAvant = avant.stocks[1];

    const vente = await createVente({
      agenceId: 1,
      caissierId: 3,
      caissierNom: 'Aïcha Dossou',
      lignes: [{ produitId: 1, quantite: 5, tarif: 'detail' }],
    });

    const apresVente = await getProduit(1);
    expect(apresVente.stocks[1]).toBe(stockAvant - 5);

    const annulee = await annulerVente(vente.id, {
      motif: 'Erreur de saisie quantité',
      role: 'admin',
      auteur: 'Sébastien Agossou',
    });
    expect(annulee.statut).toBe('annulee');

    const apresAnnulation = await getProduit(1);
    expect(apresAnnulation.stocks[1]).toBe(stockAvant);
  });

  it('refuse une annulation sans motif ou par un non-admin (R16)', async () => {
    await expect(
      annulerVente(1, { motif: '', role: 'admin', auteur: 'Admin' })
    ).rejects.toMatchObject({ status: 422 });

    await expect(
      annulerVente(1, { motif: 'Test', role: 'caissier', auteur: 'Aïcha' })
    ).rejects.toMatchObject({ status: 403 });
  });

  it('refuse une vente si stock insuffisant (R4)', async () => {
    await expect(
      createVente({
        agenceId: 1,
        caissierId: 3,
        caissierNom: 'Aïcha',
        lignes: [{ produitId: 4, quantite: 1, tarif: 'detail' }],
      })
    ).rejects.toMatchObject({ status: 422 });
  });
});
