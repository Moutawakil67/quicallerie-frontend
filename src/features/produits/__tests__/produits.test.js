import { describe, it, expect, beforeEach } from 'vitest';
import { validateProduit } from '../schemas';
import { createProduit, listProduits, toggleProduitActif } from '../api';
import { resetMockDb } from '../../../lib/api/mockDb';

describe('produits (R8, R9)', () => {
  beforeEach(() => {
    resetMockDb();
  });

  it('refuse un prix de gros superieur au prix de detail (R9)', () => {
    const errors = validateProduit({
      nom: 'Ciment Test',
      reference: 'TST-01',
      categorieId: 1,
      unite: 'sac',
      prixDetail: 4000,
      prixGros: 4500,
      stockMinimum: 10,
    });
    expect(errors.prixGros).toBeDefined();
  });

  it('cree un produit valide puis permet de le desactiver (R8)', async () => {
    const created = await createProduit({
      nom: 'Pointe 80mm',
      reference: 'PNT-80',
      categorieId: 2,
      unite: 'kg',
      prixDetail: 1500,
      prixGros: 1300,
      stockMinimum: 20,
    });
    expect(created.id).toBeDefined();
    expect(created.actif).toBe(true);

    const updated = await toggleProduitActif(created.id);
    expect(updated.actif).toBe(false);

    const all = await listProduits({ includeInactive: true });
    expect(all.some((p) => p.id === created.id && !p.actif)).toBe(true);
  });
});
