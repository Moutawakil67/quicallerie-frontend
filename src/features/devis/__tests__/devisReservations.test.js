import { describe, it, expect, beforeEach } from 'vitest';
import { convertirDevisEnVente, createDevis } from '../api';
import {
  createReservation,
  libererReservation,
} from '../../reservations/api';
import { getProduit } from '../../produits/api';
import { getStockDisponible, readMockDb, resetMockDb } from '../../../lib/api/mockDb';

describe('devis & reservations (R12, R18)', () => {
  beforeEach(() => {
    resetMockDb();
  });

  it('cree un devis sans modifier le stock puis le convertit en vente (R18)', async () => {
    const avant = await getProduit(1);
    const stockAvant = avant.stocks[1];

    const devis = await createDevis({
      agenceId: 1,
      clientId: 1,
      dateValidite: '2026-12-30',
      lignes: [{ produitId: 1, quantite: 5, tarif: 'gros' }],
    });

    const pendant = await getProduit(1);
    expect(pendant.stocks[1]).toBe(stockAvant);

    const vente = await convertirDevisEnVente(devis.id, {
      caissierId: 3,
      caissierNom: 'Aïcha',
    });
    expect(vente.total).toBe(5 * 3950);

    const apres = await getProduit(1);
    expect(apres.stocks[1]).toBe(stockAvant - 5);
  });

  it('bloque le stock disponible pendant 7 jours et le libere sur action responsable (R12)', async () => {
    const dispoAvant = getStockDisponible(readMockDb(), 1, 1);

    const res = await createReservation({
      agenceId: 1,
      clientId: 1,
      produitId: 1,
      quantite: 10,
    });
    expect(res.statut).toBe('active');
    expect(getStockDisponible(readMockDb(), 1, 1)).toBe(dispoAvant - 10);

    await expect(
      libererReservation(res.id, { role: 'caissier' })
    ).rejects.toMatchObject({ status: 403 });

    const liberee = await libererReservation(res.id, { role: 'responsable' });
    expect(liberee.statut).toBe('annulee');
    expect(getStockDisponible(readMockDb(), 1, 1)).toBe(dispoAvant);
  });
});
