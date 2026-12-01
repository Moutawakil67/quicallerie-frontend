import { describe, it, expect, beforeEach } from 'vitest';
import { createTransfert, validerTransfert } from '../api';
import { getProduit } from '../../produits/api';
import { resetMockDb } from '../../../lib/api/mockDb';

describe('transferts inter-agences (R14)', () => {
  beforeEach(() => {
    resetMockDb();
  });

  it('ne modifie le stock qu a la validation par le responsable destinataire (R14)', async () => {
    const avant = await getProduit(1);
    const srcAvant = avant.stocks[1];
    const dstAvant = avant.stocks[2];

    const trf = await createTransfert({
      agenceSourceId: 1,
      agenceCibleId: 2,
      produitId: 1,
      quantite: 15,
      chauffeur: 'Paul D.',
      immatriculation: 'BJ-9901-RB',
      auteur: 'Koffi Mensah',
    });

    // Stock inchange a la creation
    const pendant = await getProduit(1);
    expect(pendant.stocks[1]).toBe(srcAvant);
    expect(pendant.stocks[2]).toBe(dstAvant);

    // Un magasinier ou un responsable d'une autre agence ne peut pas valider
    await expect(
      validerTransfert(trf.id, { role: 'magasinier', agenceId: 2, auteur: 'Koffi' })
    ).rejects.toMatchObject({ status: 403 });

    await expect(
      validerTransfert(trf.id, { role: 'responsable', agenceId: 3, auteur: 'Autre' })
    ).rejects.toMatchObject({ status: 403 });

    // Le responsable de l'agence destinataire (2) valide -> stock mis a jour
    const valide = await validerTransfert(trf.id, {
      role: 'responsable',
      agenceId: 2,
      auteur: 'Nadine Zinsou',
    });
    expect(valide.statut).toBe('valide');

    const apres = await getProduit(1);
    expect(apres.stocks[1]).toBe(srcAvant - 15);
    expect(apres.stocks[2]).toBe(dstAvant + 15);
  });
});
