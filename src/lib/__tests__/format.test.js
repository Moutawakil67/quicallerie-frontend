import { describe, it, expect } from 'vitest';
import { formatFCFA, formatDate } from '../format';

describe('format', () => {
  it('formate un montant en FCFA avec separateur et sans decimales', () => {
    const result = formatFCFA(1250000);
    expect(result.replace(/\u00a0|\u202f/g, ' ')).toBe('1 250 000 FCFA');
    expect(formatFCFA(0).replace(/\u00a0|\u202f/g, ' ')).toBe('0 FCFA');
  });

  it('formate une date en JJ/MM/AAAA', () => {
    expect(formatDate('2026-12-01T14:30:00Z')).toMatch(/^\d{2}\/\d{2}\/2026$/);
    expect(formatDate('')).toBe('—');
  });
});
