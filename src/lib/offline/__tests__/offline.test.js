import { describe, it, expect, beforeEach } from 'vitest';
import {
  clearOfflineStore,
  enqueueOfflineSale,
  getOfflineQueue,
  syncOfflineQueue,
} from '../syncQueue';
import { listVentes } from '../../../features/ventes/api';
import { resetMockDb } from '../../api/mockDb';

describe('mode hors ligne (CDC §16)', () => {
  beforeEach(() => {
    resetMockDb();
    clearOfflineStore();
  });

  it('enregistre une vente avec uuid unique et evite tout doublon a la synchronisation', async () => {
    const avant = (await listVentes({ agenceId: 1 })).length;

    const item = enqueueOfflineSale({
      agenceId: 1,
      caissierId: 3,
      caissierNom: 'Aïcha Dossou',
      modePaiement: 'especes',
      lignes: [{ produitId: 1, quantite: 2, tarif: 'detail' }],
    });

    expect(item.uuid).toBeDefined();
    expect(getOfflineQueue()).toHaveLength(1);

    const firstSync = await syncOfflineQueue();
    expect(firstSync.syncedCount).toBe(1);
    expect(getOfflineQueue()).toHaveLength(0);

    // Rejouer avec le meme uuid ne doit pas creer de doublon
    const secondSync = await syncOfflineQueue([item]);
    expect(secondSync.syncedCount).toBe(0);

    const apres = (await listVentes({ agenceId: 1 })).length;
    expect(apres).toBe(avant + 1);
  });
});
