import { describe, it, expect, vi, afterEach } from 'vitest';
import { createVente } from '../api';

describe('ventes à crédit avec acompte initial en mode réel', () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it('enregistre un paiement initial via POST /api/ventes/{id}/paiements quand acompte > 0', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: {
            id: 55,
            numero: 'VNT-55',
            client_id: 2,
            mode_paiement: 'CREDIT',
            montant_brut: 10000,
            montant_remise: 0,
            montant_total: 10000,
            statut: 'VALIDEE',
            lignes: [],
          },
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: {
            id: 901,
            vente_id: 55,
            montant: 3000,
            mode: 'ESPECES',
            reference: 'Acompte caisse',
            date_paiement: '2026-12-10T10:00:00Z',
          },
        }),
      });
    globalThis.fetch = fetchMock;

    const vente = await createVente({
      agenceId: 1,
      caissierId: 3,
      caissierNom: 'Aïcha',
      clientId: 2,
      modePaiement: 'credit',
      montantPaye: 3000,
      montantBrut: 10000,
      dateEcheance: '2026-12-30',
      lignes: [{ produitId: 1, quantite: 2, tarif: 'detail' }],
    });

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[0][0]).toMatch(/\/api\/ventes$/);
    expect(fetchMock.mock.calls[1][0]).toMatch(/\/api\/ventes\/55\/paiements$/);

    const paiementBody = JSON.parse(fetchMock.mock.calls[1][1].body);
    expect(paiementBody).toEqual({
      montant: 3000,
      mode: 'ESPECES',
      reference: 'Acompte caisse',
    });

    expect(vente.montantPaye).toBe(3000);
    expect(vente.soldeRestant).toBe(7000);
    expect(vente.paiements).toHaveLength(1);
  });

  it('transmet le mode MOBILE_MONEY et la référence pour un acompte Mobile Money', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: {
            id: 56,
            numero: 'VNT-56',
            client_id: 2,
            mode_paiement: 'CREDIT',
            montant_brut: 10000,
            montant_remise: 0,
            montant_total: 10000,
            statut: 'VALIDEE',
            lignes: [],
          },
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: {
            id: 902,
            vente_id: 56,
            montant: 4000,
            mode: 'MOBILE_MONEY',
            reference: 'MOMO-123',
          },
        }),
      });
    globalThis.fetch = fetchMock;

    const vente = await createVente({
      agenceId: 1,
      caissierId: 3,
      caissierNom: 'Aïcha',
      clientId: 2,
      modePaiement: 'credit',
      montantPaye: 4000,
      modeAcompte: 'momo',
      referenceAcompte: 'MOMO-123',
      montantBrut: 10000,
      lignes: [{ produitId: 1, quantite: 2, tarif: 'detail' }],
    });

    const paiementBody = JSON.parse(fetchMock.mock.calls[1][1].body);
    expect(paiementBody).toEqual({
      montant: 4000,
      mode: 'MOBILE_MONEY',
      reference: 'MOMO-123',
    });
    expect(vente.montantPaye).toBe(4000);
    expect(vente.soldeRestant).toBe(6000);
  });

  it('refuse un acompte supérieur au total net avant d appeler le serveur', async () => {
    const fetchMock = vi.fn();
    globalThis.fetch = fetchMock;

    await expect(
      createVente({
        agenceId: 1,
        caissierId: 3,
        caissierNom: 'Aïcha',
        clientId: 2,
        modePaiement: 'credit',
        montantPaye: 12000,
        montantBrut: 10000,
        lignes: [{ produitId: 1, quantite: 2, tarif: 'detail' }],
      })
    ).rejects.toThrow(/dépasser le total/);

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('n envoie pas de paiement si acompte = 0', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        data: {
          id: 57,
          numero: 'VNT-57',
          client_id: 2,
          mode_paiement: 'CREDIT',
          montant_brut: 10000,
          montant_remise: 0,
          montant_total: 10000,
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
      clientId: 2,
      modePaiement: 'credit',
      montantPaye: 0,
      montantBrut: 10000,
      lignes: [{ produitId: 1, quantite: 2, tarif: 'detail' }],
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(vente.montantPaye).toBe(0);
    expect(vente.soldeRestant).toBe(10000);
  });
});
