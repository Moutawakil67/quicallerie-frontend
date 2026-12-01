import { describe, it, expect } from 'vitest';
import { ROLES, can } from '../permissions';

describe('permissions', () => {
  it('autorise uniquement admin pour annuler une vente', () => {
    expect(can(ROLES.ADMIN, 'ventes.annuler')).toBe(true);
    expect(can(ROLES.RESPONSABLE, 'ventes.annuler')).toBe(false);
    expect(can(ROLES.CAISSIER, 'ventes.annuler')).toBe(false);
    expect(can(ROLES.MAGASINIER, 'ventes.annuler')).toBe(false);
  });

  it('autorise magasinier et admin pour creer/modifier produits et mouvements', () => {
    expect(can(ROLES.MAGASINIER, 'produits.editer')).toBe(true);
    expect(can(ROLES.MAGASINIER, 'stock.mouvement')).toBe(true);
    expect(can(ROLES.CAISSIER, 'produits.editer')).toBe(false);
    expect(can(ROLES.CAISSIER, 'ventes.creer')).toBe(true);
  });

  it('reserve les utilisateurs et categories a admin', () => {
    expect(can(ROLES.ADMIN, 'utilisateurs.gerer')).toBe(true);
    expect(can(ROLES.ADMIN, 'categories.gerer')).toBe(true);
    expect(can(ROLES.RESPONSABLE, 'utilisateurs.gerer')).toBe(false);
  });
});
