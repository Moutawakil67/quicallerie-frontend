import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  listAgences,
  getAgence,
  createAgence,
  updateAgence,
  desactiverAgence,
  toggleAgenceActif,
} from '../api';

describe('agences api (endpoints réels)', () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it('appelle GET /api/agences et mappe les agences', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        data: [
          {
            id: 10,
            nom: 'Agence Porto-Novo',
            code: 'PN-01',
            ville: 'Porto-Novo',
            adresse: 'Ouando',
            telephone: '+229 20 21 00 00',
            actif: 1,
            est_principal: 1,
          },
        ],
      }),
    });
    globalThis.fetch = fetchMock;

    const list = await listAgences();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toMatch(/\/api\/agences$/);
    expect(list).toEqual([
      {
        id: 10,
        nom: 'Agence Porto-Novo',
        code: 'PN-01',
        ville: 'Porto-Novo',
        adresse: 'Ouando',
        telephone: '+229 20 21 00 00',
        actif: true,
        estPrincipal: true,
      },
    ]);
  });

  it('appelle GET /api/agences/{id}, POST, PUT, PATCH /desactiver et PATCH /toggle', async () => {
    const fetchMock = vi.fn().mockImplementation(async (url, opts = {}) => {
      if (url.endsWith('/api/agences/5') && (!opts.method || opts.method === 'GET')) {
        return {
          ok: true,
          json: async () => ({
            data: { id: 5, nom: 'Dépôt Calavi', ville: 'Abomey-Calavi', actif: true },
          }),
        };
      }
      if (url.endsWith('/api/agences') && opts.method === 'POST') {
        const body = JSON.parse(opts.body);
        return {
          ok: true,
          json: async () => ({
            data: { id: 6, ...body, actif: true },
          }),
        };
      }
      if (url.endsWith('/api/agences/6') && opts.method === 'PUT') {
        const body = JSON.parse(opts.body);
        return {
          ok: true,
          json: async () => ({
            data: { id: 6, ...body, actif: true },
          }),
        };
      }
      if (url.endsWith('/api/agences/6/desactiver') && opts.method === 'PATCH') {
        return {
          ok: true,
          json: async () => ({
            data: { id: 6, nom: 'Dépôt Bohicon', ville: 'Bohicon', actif: false },
          }),
        };
      }
      if (url.endsWith('/api/agences/6/toggle') && opts.method === 'PATCH') {
        return {
          ok: true,
          json: async () => ({
            data: { id: 6, nom: 'Dépôt Bohicon', ville: 'Bohicon', actif: true },
          }),
        };
      }
      return { ok: false, status: 404, json: async () => ({}) };
    });
    globalThis.fetch = fetchMock;

    const fetched = await getAgence(5);
    expect(fetched.nom).toBe('Dépôt Calavi');

    const created = await createAgence({
      nom: 'Dépôt Bohicon',
      ville: 'Bohicon',
      adresse: 'Centre',
      telephone: '',
    });
    expect(created.id).toBe(6);

    const updated = await updateAgence(6, {
      nom: 'Dépôt Bohicon Nord',
      ville: 'Bohicon',
      adresse: 'Carrefour',
      telephone: '+229 22 00 00 00',
    });
    expect(updated.nom).toBe('Dépôt Bohicon Nord');

    const deactivated = await desactiverAgence(6);
    expect(deactivated.actif).toBe(false);

    const toggled = await toggleAgenceActif(6);
    expect(toggled.actif).toBe(true);
  });

  it('valide nom et ville avant appel POST /api/agences', async () => {
    await expect(createAgence({ nom: '', ville: '' })).rejects.toMatchObject({
      status: 422,
      fieldErrors: {
        nom: expect.any(String),
        ville: expect.any(String),
      },
    });
  });
});
