import { describe, it, expect, vi, afterEach } from 'vitest';
import { buildPlafondsParRole, getParametres } from '../../admin/api';
import { demanderRemise, getRemise, listRemises, traiterRemise } from '../api';
import { createVente } from '../../ventes/api';

describe('plafonds de remise dynamiques depuis /api/parametres', () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it('parse les plafonds depuis GET /api/parametres (liste cle/valeur)', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        data: [
          { cle: 'entreprise.nom', valeur: 'Quincaillerie BTP' },
          { cle: 'remise.plafond.CAISSIER', valeur: '5' },
          { cle: 'remise.plafond.RESPONSABLE', valeur: '10' },
          { cle: 'remise.plafond.ADMIN', valeur: '20' },
          { cle: 'remise.plafond.MAGASINIER', valeur: '1' },
        ],
      }),
    });

    const params = await getParametres();
    expect(params.plafondRemiseCaissier).toBe(5);
    expect(params.plafondRemiseResponsable).toBe(10);
    expect(params.plafondRemiseAdmin).toBe(20);
    expect(buildPlafondsParRole(params)).toEqual({
      caissier: 5,
      responsable: 10,
      admin: 20,
      magasinier: 1,
    });
  });

  it('retourne 0 si les clés remise.plafond.* sont absentes de GET /api/parametres', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ data: [] }),
    });

    const params = await getParametres();
    expect(buildPlafondsParRole(params)).toEqual({
      caissier: 0,
      responsable: 0,
      admin: 0,
      magasinier: 0,
    });
  });

  it('autorise demanderRemise > 12 % si maxPourcentage du backend est 20 %', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        data: {
          id: 9,
          agence_id: 1,
          pourcentage: 15,
          montant: 15000,
          motif: 'Gros chantier',
          statut: 'EN_ATTENTE',
        },
      }),
    });
    globalThis.fetch = fetchMock;

    const res = await demanderRemise({
      agenceId: 1,
      demandeur: 'Caissier',
      montantBrut: 100000,
      pourcentage: 15,
      motif: 'Gros chantier',
      maxPourcentage: 20,
    });

    expect(res.pourcentage).toBe(15);
    expect(fetchMock.mock.calls[0][0]).toMatch(/\/api\/remises$/);

    await expect(
      demanderRemise({
        agenceId: 1,
        demandeur: 'Caissier',
        montantBrut: 100000,
        pourcentage: 25,
        motif: 'Trop élevé',
        maxPourcentage: 20,
      })
    ).rejects.toThrow(/20 %/);
  });

  it('applique plafondRole et maxPlafond dynamiques dans createVente', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        data: { id: 101, numero: 'VNT-101', total: 9500, statut: 'VALIDEE', lignes: [] },
      }),
    });
    globalThis.fetch = fetchMock;

    const vente = await createVente({
      agenceId: 1,
      caissierId: 2,
      caissierNom: 'Kossi',
      role: 'caissier',
      remisePourcent: 5,
      plafondRole: 5,
      maxPlafond: 20,
      lignes: [{ produitId: 1, quantite: 2, tarif: 'detail' }],
    });

    expect(vente.id).toBe(101);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    await expect(
      createVente({
        agenceId: 1,
        caissierId: 2,
        caissierNom: 'Kossi',
        role: 'caissier',
        remisePourcent: 6,
        plafondRole: 5,
        maxPlafond: 20,
        lignes: [{ produitId: 1, quantite: 2, tarif: 'detail' }],
      })
    ).rejects.toThrow(/5 %/);

    const venteApprouvee = await createVente({
      agenceId: 1,
      caissierId: 2,
      caissierNom: 'Kossi',
      role: 'caissier',
      remisePourcent: 15,
      remiseApprouvee: true,
      plafondRole: 5,
      maxPlafond: 20,
      lignes: [{ produitId: 1, quantite: 2, tarif: 'detail' }],
    });

    expect(venteApprouvee.id).toBe(101);
  });

  it('envoie la décision au backend sans bloquer sur une constante frontend dans traiterRemise', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        data: { id: 4, statut: 'APPROUVEE', pourcentage: 6 },
      }),
    });
    globalThis.fetch = fetchMock;

    const res = await traiterRemise(4, {
      decision: 'approuvee',
      role: 'responsable',
      auteur: 'Chef Agence',
      plafond: 6,
    });

    expect(res.statut).toBe('approuvee');
    expect(fetchMock.mock.calls[0][0]).toMatch(/\/api\/remises\/4\/approuver$/);
  });

  it('envoie remise_id à POST /api/ventes lorsqu une remise approuvée est utilisée', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        data: {
          id: 202,
          numero: 'VNT-202',
          remise_id: 14,
          montant_brut: 10000,
          montant_remise: 1000,
          montant_total: 9000,
          statut: 'VALIDEE',
          lignes: [],
        },
      }),
    });
    globalThis.fetch = fetchMock;

    const vente = await createVente({
      agenceId: 1,
      caissierId: 3,
      caissierNom: 'Aïcha',
      role: 'caissier',
      remiseId: 14,
      remisePourcent: 10,
      plafondRole: 3,
      maxPlafond: 12,
      lignes: [{ produitId: 1, quantite: 2, tarif: 'detail' }],
    });

    const sentBody = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(sentBody.remise_id).toBe(14);
    expect(vente.remiseId).toBe(14);
    expect(vente.remiseMontant).toBe(1000);
    expect(vente.remisePourcent).toBe(10);
    expect(vente.total).toBe(9000);
  });

  it('crée, approuve et attache remise_id automatiquement si autoApproveRemise est actif', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: { id: 77, agence_id: 1, montant: 1000, pourcentage: 10, statut: 'EN_ATTENTE' },
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: { id: 77, agence_id: 1, montant: 1000, pourcentage: 10, statut: 'APPROUVEE' },
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: {
            id: 203,
            numero: 'VNT-203',
            remise_id: 77,
            montant_brut: 10000,
            montant_remise: 1000,
            montant_total: 9000,
            statut: 'VALIDEE',
            lignes: [],
          },
        }),
      });
    globalThis.fetch = fetchMock;

    const vente = await createVente({
      agenceId: 1,
      caissierId: 1,
      caissierNom: 'Admin',
      role: 'admin',
      remisePourcent: 10,
      autoApproveRemise: true,
      remiseMontant: 1000,
      montantBrut: 10000,
      plafondRole: 12,
      maxPlafond: 12,
      lignes: [{ produitId: 1, quantite: 2, tarif: 'detail' }],
    });

    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(fetchMock.mock.calls[0][0]).toMatch(/\/api\/remises$/);
    expect(fetchMock.mock.calls[1][0]).toMatch(/\/api\/remises\/77\/approuver$/);
    expect(fetchMock.mock.calls[2][0]).toMatch(/\/api\/ventes$/);
    expect(JSON.parse(fetchMock.mock.calls[2][1].body).remise_id).toBe(77);
    expect(vente.remiseMontant).toBe(1000);
  });

  it('filtre les remises par statut et récupère une remise par id', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: [{ id: 15, agence_id: 1, montant: 500, pourcentage: 5, statut: 'APPROUVEE' }],
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: { id: 15, agence_id: 1, montant: 500, pourcentage: 5, statut: 'APPROUVEE' },
        }),
      });
    globalThis.fetch = fetchMock;

    const list = await listRemises(1, { statut: 'APPROUVEE' });
    expect(fetchMock.mock.calls[0][0]).toMatch(/\/api\/remises\?agence_id=1&statut=APPROUVEE$/);
    expect(list[0]).toMatchObject({ id: 15, statut: 'approuvee', pourcentage: 5, montantRemise: 500 });

    const single = await getRemise(15);
    expect(fetchMock.mock.calls[1][0]).toMatch(/\/api\/remises\/15$/);
    expect(single.statut).toBe('approuvee');
  });
});
