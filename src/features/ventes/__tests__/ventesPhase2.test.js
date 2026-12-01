import { describe, it, expect, beforeEach } from 'vitest';
import { annulerVente, createVente } from '../api';
import { demanderRemise, traiterRemise } from '../../remises/api';
import { resetMockDb } from '../../../lib/api/mockDb';

describe('ventes phase 2 & remises (R10, R11, R17)', () => {
  beforeEach(() => {
    resetMockDb();
  });

  it('exige un client pour une vente a credit et annule la dette lors de l annulation (R11, R17)', async () => {
    await expect(
      createVente({
        agenceId: 1,
        caissierId: 3,
        caissierNom: 'Aïcha',
        modePaiement: 'credit',
        lignes: [{ produitId: 1, quantite: 2, tarif: 'detail' }],
      })
    ).rejects.toMatchObject({ status: 422 });

    const creditSale = await createVente({
      agenceId: 1,
      caissierId: 3,
      caissierNom: 'Aïcha',
      clientId: 1,
      modePaiement: 'credit',
      montantPaye: 2000,
      dateEcheance: '2026-12-30',
      lignes: [{ produitId: 1, quantite: 2, tarif: 'detail' }],
    });

    expect(creditSale.total).toBe(8400);
    expect(creditSale.soldeRestant).toBe(6400);

    const annulee = await annulerVente(creditSale.id, {
      motif: 'Erreur client',
      role: 'admin',
      auteur: 'Admin',
    });
    expect(annulee.soldeRestant).toBe(0);
  });

  it('exige une reference pour Mobile Money', async () => {
    await expect(
      createVente({
        agenceId: 1,
        caissierId: 3,
        caissierNom: 'Aïcha',
        modePaiement: 'momo',
        referencePaiement: '',
        lignes: [{ produitId: 1, quantite: 1, tarif: 'detail' }],
      })
    ).rejects.toMatchObject({ status: 422 });
  });

  it('cree une demande de remise et permet l approbation par un responsable (R10)', async () => {
    const demande = await demanderRemise({
      agenceId: 1,
      clientNom: 'Client Chantier',
      demandeur: 'Aïcha Dossou',
      montantBrut: 100000,
      pourcentage: 6,
      motif: 'Gros volume',
    });
    expect(demande.statut).toBe('en_attente');

    const traitee = await traiterRemise(demande.id, {
      decision: 'approuvee',
      role: 'responsable',
      auteur: 'Nadine Zinsou',
    });
    expect(traitee.statut).toBe('approuvee');
  });
});
