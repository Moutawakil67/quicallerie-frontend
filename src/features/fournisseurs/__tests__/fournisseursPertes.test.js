import { describe, it, expect, beforeEach } from 'vitest';
import { createCommande, receptionnerCommande } from '../api';
import { createPerteRetour } from '../../pertes-retours/api';
import { getProduit } from '../../produits/api';
import { resetMockDb } from '../../../lib/api/mockDb';

describe('fournisseurs receptions & pertes/retours (R4, R5, R13)', () => {
  beforeEach(() => {
    resetMockDb();
  });

  it('reception partielle puis totale met a jour le statut et incremente le stock (R13)', async () => {
    const avant = await getProduit(2);
    const stockAvant = avant.stocks[1];

    const cmd = await createCommande({
      agenceId: 1,
      fournisseurId: 2,
      lignes: [{ produitId: 2, quantiteCommandee: 20, prixAchat: 5400 }],
    });
    expect(cmd.statut).toBe('en_attente');

    const partielle = await receptionnerCommande(cmd.id, {
      receptions: [{ produitId: 2, quantiteRecue: 12 }],
      auteur: 'Koffi',
    });
    expect(partielle.statut).toBe('partiellement_livree');
    expect((await getProduit(2)).stocks[1]).toBe(stockAvant + 12);

    const totale = await receptionnerCommande(cmd.id, {
      receptions: [{ produitId: 2, quantiteRecue: 8 }],
      auteur: 'Koffi',
    });
    expect(totale.statut).toBe('totalement_livree');
    expect((await getProduit(2)).stocks[1]).toBe(stockAvant + 20);
  });

  it('retour client augmente le stock et perte refuse stock negatif (R4, R5)', async () => {
    const avant = (await getProduit(1)).stocks[1];
    await createPerteRetour({
      agenceId: 1,
      type: 'retour_client',
      produitId: 1,
      quantite: 3,
      motif: 'Surplus chantier',
      auteur: 'Aïcha',
    });
    expect((await getProduit(1)).stocks[1]).toBe(avant + 3);

    await expect(
      createPerteRetour({
        agenceId: 1,
        type: 'perte',
        produitId: 4, // stock 0 a l'agence 1
        quantite: 2,
        motif: 'Casse',
        auteur: 'Koffi',
      })
    ).rejects.toMatchObject({ status: 422 });
  });
});
