import { describe, it, expect } from 'vitest';
import { classerClientsFidelite } from '../score';

describe('score fidelite (CDC §7.2)', () => {
  it('calcule A, B, C et classe les clients par score puis montant', () => {
    const now = new Date('2026-12-01T12:00:00Z');
    const clients = [
      { id: 1, nom: 'Entreprise Alpha' },
      { id: 2, nom: 'Maçon Koffi' },
      { id: 3, nom: 'Client Inactif' },
    ];
    const ventes = [
      {
        id: 1,
        clientId: 1,
        agenceId: 1,
        statut: 'validee',
        total: 1000000,
        modePaiement: 'especes',
        createdAt: '2026-10-01T10:00:00Z',
      },
      {
        id: 2,
        clientId: 2,
        agenceId: 1,
        statut: 'validee',
        total: 500000,
        modePaiement: 'credit',
        soldeRestant: 0,
        dateEcheance: '2026-12-15',
        dateSolde: '2026-11-20',
        createdAt: '2026-11-01T10:00:00Z',
      },
      {
        id: 3,
        clientId: 2,
        agenceId: 1,
        statut: 'validee',
        total: 250000,
        modePaiement: 'especes',
        createdAt: '2026-11-10T10:00:00Z',
      },
    ];

    const classement = classerClientsFidelite({ clients, ventes, now });
    expect(classement).toHaveLength(3);

    const alpha = classement.find((c) => c.id === 1);
    const koffi = classement.find((c) => c.id === 2);
    const inactif = classement.find((c) => c.id === 3);

    expect(inactif.score).toBe(0);
    // Alpha: A=100, B=50, C=50 -> 40 + 15 + 15 = 70
    expect(alpha.score).toBe(70);
    // Koffi: A=75, B=100, C=100 -> 30 + 30 + 30 = 90
    expect(koffi.score).toBe(90);
    expect(classement[0].id).toBe(2);
  });
});
