import { ROLES } from '../../config/constants';
import { USE_MOCK, apiFetch, mockDelay } from '../../lib/api/client';
import { readMockDb } from '../../lib/api/mockDb';

export async function getDashboardData({ role, agenceId, allAgencies = false }) {
  if (!USE_MOCK) {
    const params = new URLSearchParams({ role });
    if (agenceId && !allAgencies) params.set('agence_id', agenceId);
    return apiFetch(`/api/dashboard?${params.toString()}`);
  }

  await mockDelay();
  const db = readMockDb();
  const scopeAll = role === ROLES.ADMIN && allAgencies;

  const ventesValides = db.ventes.filter(
    (v) => v.statut === 'validee' && (scopeAll ? true : v.agenceId === Number(agenceId))
  );

  const caTotal = ventesValides.reduce((sum, v) => sum + v.total, 0);
  const nbVentes = ventesValides.length;
  const panierMoyen = nbVentes > 0 ? Math.round(caTotal / nbVentes) : 0;

  const dettesEnAttente = ventesValides
    .filter((v) => v.modePaiement === 'credit' && Number(v.soldeRestant || 0) > 0)
    .reduce((sum, v) => sum + Number(v.soldeRestant || 0), 0);

  const commandesEnCours = (db.commandes || []).filter(
    (c) =>
      c.statut !== 'totalement_livree' &&
      (scopeAll ? true : c.agenceId === Number(agenceId))
  ).length;

  const remisesEnAttente = (db.remises || []).filter(
    (r) =>
      r.statut === 'en_attente' &&
      (scopeAll ? true : r.agenceId === Number(agenceId))
  ).length;

  const productCounts = {};
  for (const vente of ventesValides) {
    for (const ligne of vente.lignes) {
      if (!productCounts[ligne.produitId]) {
        productCounts[ligne.produitId] = {
          produitId: ligne.produitId,
          nom: ligne.nom,
          quantite: 0,
          montant: 0,
        };
      }
      productCounts[ligne.produitId].quantite += ligne.quantite;
      productCounts[ligne.produitId].montant += ligne.sousTotal;
    }
  }
  const topProduits = Object.values(productCounts)
    .sort((a, b) => b.montant - a.montant)
    .slice(0, 5);

  const alertesStock = db.produits
    .filter((p) => p.actif)
    .map((p) => {
      const qte = Number(p.stocks?.[agenceId] ?? 0);
      return {
        id: p.id,
        nom: p.nom,
        unite: p.unite,
        stockLocal: qte,
        stockMinimum: p.stockMinimum,
      };
    })
    .filter((p) => p.stockLocal < p.stockMinimum);

  const mouvementsRecents = db.mouvements
    .filter((m) => (scopeAll ? true : m.agenceId === Number(agenceId)))
    .slice(0, 5)
    .map((m) => ({
      ...m,
      produitNom: db.produits.find((p) => p.id === m.produitId)?.nom || 'Produit',
    }));

  // Matrice CDC §12 : le magasinier ne voit pas le CA ni les dettes
  if (role === ROLES.MAGASINIER) {
    return {
      produitsActifs: db.produits.filter((p) => p.actif).length,
      commandesEnCours,
      alertesStock,
      mouvementsRecents,
    };
  }

  return {
    caTotal,
    nbVentes,
    panierMoyen,
    dettesEnAttente,
    commandesEnCours,
    remisesEnAttente,
    topProduits,
    alertesStock,
    ventesRecentes: ventesValides.slice(0, 5),
  };
}
