import { describe, it, expect, beforeEach } from 'vitest';
import { createLivraison, updateLivraisonStatut } from '../api';
import { resetMockDb } from '../../../lib/api/mockDb';

describe('livraisons chantier (R19)', () => {
  beforeEach(() => {
    resetMockDb();
  });

  it('refuse un second bon de livraison pour la meme vente et met a jour le statut (R19)', async () => {
    // Vente 1 a deja BL-2026-001
    await expect(
      createLivraison({
        venteId: 1,
        adresseChantier: 'Doublon chantier',
        chauffeur: 'Ali',
      })
    ).rejects.toMatchObject({ status: 422 });

    // Vente 2 n'a pas encore de bon de livraison
    const bl = await createLivraison({
      venteId: 2,
      adresseChantier: 'Chantier Godomey',
      chauffeur: 'Sébastien',
      immatriculation: 'BJ-1234-RB',
      fraisLivraison: 7500,
    });
    expect(bl.statut).toBe('prepare');

    const enRoute = await updateLivraisonStatut(bl.id, 'en_route');
    expect(enRoute.statut).toBe('en_route');

    const livre = await updateLivraisonStatut(bl.id, 'livre');
    expect(livre.statut).toBe('livre');
  });
});
