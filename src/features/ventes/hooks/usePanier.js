import { useState } from 'react';

export function usePanier() {
  const [lignes, setLignes] = useState([]);

  function ajouterProduit(produit, agenceId) {
    const stockMax = Number(produit.stocks?.[agenceId] ?? 0);
    if (stockMax <= 0) return;

    setLignes((prev) => {
      const existing = prev.find((l) => l.produitId === produit.id);
      if (existing) {
        const nextQty = Math.min(existing.quantite + 1, stockMax);
        return prev.map((l) =>
          l.produitId === produit.id ? { ...l, quantite: nextQty } : l
        );
      }
      return [
        ...prev,
        {
          produitId: produit.id,
          nom: produit.nom,
          unite: produit.unite,
          prixDetail: produit.prixDetail,
          prixGros: produit.prixGros,
          tarif: 'detail',
          quantite: 1,
          stockMax,
        },
      ];
    });
  }

  function updateQuantite(produitId, quantite) {
    const qte = Number(quantite);
    if (!Number.isFinite(qte) || qte <= 0) {
      retirerLigne(produitId);
      return;
    }
    setLignes((prev) =>
      prev.map((l) =>
        l.produitId === produitId
          ? { ...l, quantite: Math.min(qte, l.stockMax) }
          : l
      )
    );
  }

  function toggleTarif(produitId) {
    setLignes((prev) =>
      prev.map((l) =>
        l.produitId === produitId
          ? { ...l, tarif: l.tarif === 'detail' ? 'gros' : 'detail' }
          : l
      )
    );
  }

  function retirerLigne(produitId) {
    setLignes((prev) => prev.filter((l) => l.produitId !== produitId));
  }

  function viderPanier() {
    setLignes([]);
  }

  const total = lignes.reduce((sum, l) => {
    const prix = l.tarif === 'gros' ? l.prixGros : l.prixDetail;
    return sum + prix * l.quantite;
  }, 0);

  return {
    lignes,
    total,
    ajouterProduit,
    updateQuantite,
    toggleTarif,
    retirerLigne,
    viderPanier,
  };
}
