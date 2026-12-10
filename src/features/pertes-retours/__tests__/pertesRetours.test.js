import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  createPerteRetour,
  listPertesRetours,
  normalizePerteRetourType,
} from '../api';

describe('pertes-retours api (normalisation backend)', () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it('normalise les types frontend vers les valeurs attendues par le backend', () => {
    expect(normalizePerteRetourType('perte')).toBe('AUTRE');
    expect(normalizePerteRetourType('retour_client')).toBe('CLIENT');
    expect(normalizePerteRetourType('retour_fournisseur')).toBe('FOURNISSEUR');
    expect(normalizePerteRetourType('CASSE')).toBe('CASSE');
    expect(normalizePerteRetourType('VOL')).toBe('VOL');
    expect(normalizePerteRetourType('PEREMPTION')).toBe('PEREMPTION');
    expect(normalizePerteRetourType('AUTRE')).toBe('AUTRE');
    expect(normalizePerteRetourType('CLIENT')).toBe('CLIENT');
    expect(normalizePerteRetourType('FOURNISSEUR')).toBe('FOURNISSEUR');
  });

  it('envoie CLIENT, FOURNISSEUR ou CASSE/VOL/PEREMPTION/AUTRE à POST /api/pertes-retours', async () => {
    const fetchMock = vi.fn().mockImplementation(async (_url, opts) => {
      const sent = JSON.parse(opts.body);
      return {
        ok: true,
        json: async () => ({
          data: {
            id: 1,
            agence_id: sent.agence_id,
            type: sent.type,
            produit_id: sent.produit_id,
            quantite: sent.quantite,
            motif: sent.motif,
          },
        }),
      };
    });
    globalThis.fetch = fetchMock;

    await createPerteRetour({
      agenceId: 1,
      type: 'retour_client',
      produitId: 12,
      quantite: 3,
      motif: 'Surplus',
    });
    expect(JSON.parse(fetchMock.mock.calls[0][1].body).type).toBe('CLIENT');

    await createPerteRetour({
      agenceId: 1,
      type: 'retour_fournisseur',
      produitId: 12,
      quantite: 2,
      motif: 'Défaut usine',
    });
    expect(JSON.parse(fetchMock.mock.calls[1][1].body).type).toBe('FOURNISSEUR');

    await createPerteRetour({
      agenceId: 1,
      type: 'perte',
      produitId: 12,
      quantite: 1,
      motif: 'Sacs percés',
    });
    expect(JSON.parse(fetchMock.mock.calls[2][1].body).type).toBe('AUTRE');

    await createPerteRetour({
      agenceId: 1,
      type: 'CASSE',
      produitId: 12,
      quantite: 4,
      motif: 'Chute palette',
    });
    expect(JSON.parse(fetchMock.mock.calls[3][1].body).type).toBe('CASSE');
  });

  it('mappe correctement la liste GET /api/pertes-retours', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        data: [
          {
            id: 7,
            agence_id: 1,
            type: 'CLIENT',
            produit_id: 12,
            produit: { nom: 'Ciment Bouclier' },
            quantite: 2,
            motif: 'Surplus',
            user: { nom: 'Aïcha' },
            date_retour: '2026-12-10T10:00:00Z',
          },
        ],
      }),
    });

    const list = await listPertesRetours(1);
    expect(list[0]).toMatchObject({
      id: 7,
      type: 'CLIENT',
      produitNom: 'Ciment Bouclier',
      auteur: 'Aïcha',
      quantite: 2,
    });
  });
});
