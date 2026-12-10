import { describe, it, expect, vi, afterEach } from 'vitest';
import { getTop10Clients, listClients } from '../api';

describe('clients api (listClients avec dettes et agence)', () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it('enrichit resteDu et nbAchats via /dettes et /historique en passant agence_id', async () => {
    const fetchMock = vi.fn().mockImplementation(async (url) => {
      if (url.includes('/api/clients?')) {
        return {
          ok: true,
          json: async () => ({
            data: [
              { id: 1, nom: 'Entreprise Alpha', telephone: '97000001', type: 'ENTREPRENEUR' },
              { id: 2, nom: 'Jean BTP', telephone: '97000002', type: 'MACON' },
            ],
          }),
        };
      }
      if (url.includes('/api/clients/1/dettes')) {
        return {
          ok: true,
          json: async () => ({
            data: { total_dettes: 100000, total_paye: 40000, reste_du: 60000 },
          }),
        };
      }
      if (url.includes('/api/clients/1/historique')) {
        return {
          ok: true,
          json: async () => ({
            data: {
              ventes: [
                { id: 10, agence_id: 2, statut: 'VALIDEE', mode_paiement: 'CREDIT', montant_total: 100000 },
                { id: 11, agence_id: 2, statut: 'VALIDEE', mode_paiement: 'ESPECES', montant_total: 25000 },
                { id: 12, agence_id: 1, statut: 'VALIDEE', mode_paiement: 'ESPECES', montant_total: 15000 },
              ],
            },
          }),
        };
      }
      if (url.includes('/api/clients/2/dettes')) {
        return {
          ok: true,
          json: async () => ({
            data: { total_dettes: 50000, total_paye: 0, reste_du: 50000 },
          }),
        };
      }
      if (url.includes('/api/clients/2/historique')) {
        return {
          ok: true,
          json: async () => ({
            data: {
              ventes: [
                { id: 20, agence_id: 1, statut: 'VALIDEE', mode_paiement: 'CREDIT', montant_total: 50000 },
              ],
            },
          }),
        };
      }
      return { ok: false, status: 404, json: async () => ({}) };
    });
    globalThis.fetch = fetchMock;

    const list = await listClients({ search: '', agenceId: 2 });

    expect(fetchMock.mock.calls[0][0]).toMatch(/\/api\/clients\?agence_id=2$/);
    expect(list[0]).toMatchObject({
      id: 1,
      nbAchats: 2,
      resteDu: 60000,
    });
    // Client 2 n'a de crédit qu'à l'agence 1, donc 0 à l'agence 2
    expect(list[1]).toMatchObject({
      id: 2,
      nbAchats: 0,
      resteDu: 0,
    });
  });

  it('utilise reste_du et nb_achats directement si fournis par GET /api/clients', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        data: [
          {
            id: 3,
            nom: 'Client Direct',
            telephone: '97000003',
            type: 'PARTICULIER',
            nb_achats: 4,
            reste_du: 12500,
          },
        ],
      }),
    });
    globalThis.fetch = fetchMock;

    const list = await listClients({ search: 'Direct', agenceId: 1 });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(list[0]).toMatchObject({
      id: 3,
      nbAchats: 4,
      resteDu: 12500,
    });
  });

  it('interroge /api/clients/top10 sans paramètre en vue nationale et avec agence_id sinon', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        data: [
          {
            client_id: 10,
            nom: 'Client National',
            telephone: '97000010',
            type: 'ENTREPRENEUR',
            montant_total: 980000,
            frequence: 6,
            composante_a: 100,
            composante_b: 75,
            composante_c: 50,
            score: 77.5,
          },
        ],
      }),
    });
    globalThis.fetch = fetchMock;

    const national = await getTop10Clients(null);
    expect(fetchMock.mock.calls[0][0]).toMatch(/\/api\/clients\/top10$/);
    expect(national[0]).toMatchObject({
      id: 10,
      montantTotal: 980000,
      frequence: 6,
      score: 77.5,
    });

    await getTop10Clients(3);
    expect(fetchMock.mock.calls[1][0]).toMatch(/\/api\/clients\/top10\?agence_id=3$/);
  });
});
