import { ROLES } from '../config/constants';

export { ROLES };

const PERMISSIONS_BY_ROLE = {
  [ROLES.ADMIN]: [
    'dashboard.direction',
    'produits.lire',
    'produits.editer',
    'categories.gerer',
    'stock.lire',
    'stock.mouvement',
    'ventes.creer',
    'ventes.lire',
    'ventes.annuler',
    'remises.approuver',
    'clients.lire',
    'clients.editer',
    'clients.top10',
    'dettes.gerer',
    'devis.gerer',
    'reservations.gerer',
    'reservations.liberer',
    'fournisseurs.gerer',
    'pertes.gerer',
    'transferts.lire',
    'transferts.creer',
    'transferts.valider',
    'caisse.depenses',
    'caisse.cloture',
    'livraisons.gerer',
    'agences.gerer',
    'parametres.gerer',
    'utilisateurs.gerer',
    'agences.toutes',
  ],
  [ROLES.RESPONSABLE]: [
    'dashboard.direction',
    'produits.lire',
    'stock.lire',
    'ventes.lire',
    'remises.approuver',
    'clients.lire',
    'clients.top10',
    'dettes.lire',
    'devis.gerer',
    'reservations.gerer',
    'reservations.liberer',
    'transferts.lire',
    'transferts.valider',
    'caisse.depenses',
    'caisse.cloture',
    'livraisons.gerer',
  ],
  [ROLES.CAISSIER]: [
    'dashboard.caissier',
    'produits.lire',
    'stock.lire',
    'ventes.creer',
    'ventes.lire',
    'clients.lire',
    'clients.editer',
    'dettes.gerer',
    'devis.gerer',
    'reservations.gerer',
    'pertes.gerer',
    'caisse.depenses',
    'caisse.cloture',
    'livraisons.gerer',
  ],
  [ROLES.MAGASINIER]: [
    'dashboard.magasinier',
    'produits.lire',
    'produits.editer',
    'stock.lire',
    'stock.mouvement',
    'fournisseurs.gerer',
    'pertes.gerer',
    'transferts.lire',
    'transferts.creer',
    'livraisons.gerer',
  ],
};

export function can(role, permission) {
  if (!role || !permission) return false;
  const list = PERMISSIONS_BY_ROLE[String(role).toLowerCase()] || [];
  return list.includes(permission);
}

export function getHomeRouteForRole(role) {
  const normalized = String(role || '').toLowerCase();
  if (normalized === ROLES.CAISSIER) return '/dashboard/caissier';
  if (normalized === ROLES.MAGASINIER) return '/dashboard/magasinier';
  return '/dashboard';
}
