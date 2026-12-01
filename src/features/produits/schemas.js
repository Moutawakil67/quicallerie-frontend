export function validateProduit(data) {
  const errors = {};
  const prixDetail = Number(data.prixDetail);
  const prixGros = Number(data.prixGros);
  const stockMinimum = Number(data.stockMinimum);

  if (!String(data.nom || '').trim()) {
    errors.nom = 'Le nom du produit est obligatoire.';
  }
  if (!String(data.reference || '').trim()) {
    errors.reference = 'La référence est obligatoire.';
  }
  if (!data.categorieId) {
    errors.categorieId = 'Veuillez choisir une catégorie.';
  }
  if (!String(data.unite || '').trim()) {
    errors.unite = "L'unité est obligatoire.";
  }
  if (!Number.isFinite(prixDetail) || prixDetail <= 0) {
    errors.prixDetail = 'Le prix détail doit être supérieur à 0.';
  }
  if (!Number.isFinite(prixGros) || prixGros <= 0) {
    errors.prixGros = 'Le prix gros doit être supérieur à 0.';
  } else if (Number.isFinite(prixDetail) && prixGros > prixDetail) {
    errors.prixGros = 'Le prix de gros doit être inférieur ou égal au prix détail (R9).';
  }
  if (!Number.isFinite(stockMinimum) || stockMinimum < 0) {
    errors.stockMinimum = 'Le stock minimum doit être positif ou nul.';
  }

  return errors;
}

export function validateCategorie(data) {
  const errors = {};
  if (!String(data.nom || '').trim()) {
    errors.nom = 'Le nom de la catégorie est obligatoire.';
  }
  return errors;
}
