import { describe, it, expect, beforeEach } from 'vitest';
import { createDepense, validerCloture } from '../api';
import { resetMockDb } from '../../../lib/api/mockDb';

describe('caisse depenses & cloture (R15)', () => {
  beforeEach(() => {
    resetMockDb();
  });

  it('enregistre une depense puis refuse une seconde cloture le meme jour (R15)', async () => {
    const today = new Date().toISOString().slice(0, 10);

    await createDepense({
      agenceId: 1,
      categorie: 'carburant',
      libelle: 'Essence groupe',
      montant: 5000,
      auteur: 'Aïcha',
      date: today,
    });

    const cloture = await validerCloture({
      agenceId: 1,
      date: today,
      auteur: 'Aïcha Dossou',
    });
    expect(cloture.figee).toBe(true);

    await expect(
      validerCloture({ agenceId: 1, date: today, auteur: 'Aïcha Dossou' })
    ).rejects.toMatchObject({ status: 422 });
  });
});
