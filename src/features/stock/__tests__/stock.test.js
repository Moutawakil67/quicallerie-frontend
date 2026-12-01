import { describe, it, expect, beforeEach } from 'vitest';
import { createMouvement, getAlertesStock } from '../api';
import { resetMockDb } from '../../../lib/api/mockDb';

describe('stock (R4, R5, R7)', () => {
  beforeEach(() => {
    resetMockDb();
  });

  it('refuse une sortie superieure au stock disponible (R4)', async () => {
    await expect(
      createMouvement({
        produitId: 4, // Tube PVC : 0 a l'agence 1
        agenceId: 1,
        motif: 'casse',
        quantite: 2,
        auteur: 'Test',
      })
    ).rejects.toMatchObject({ status: 422 });
  });

  it('incremente le stock sur une entree et calcule les alertes avec disponibilite autre agence (R5, R7)', async () => {
    await createMouvement({
      produitId: 1,
      agenceId: 1,
      motif: 'approvisionnement',
      quantite: 10,
      auteur: 'Koffi',
    });

    const alertes = await getAlertesStock(1);
    const tubePvc = alertes.find((a) => a.id === 4);
    expect(tubePvc).toBeDefined();
    expect(tubePvc.autresAgences.length).toBeGreaterThan(0);
  });
});
