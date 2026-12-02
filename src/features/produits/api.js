import { USE_MOCK, apiFetch, mockDelay } from '../../lib/api/client';
import { ApiError } from '../../lib/api/errors';
import { mapProduit, unwrapItem, unwrapList } from '../../lib/api/mappers';
import { nextId, readMockDb, writeMockDb } from '../../lib/api/mockDb';
import { validateCategorie, validateProduit } from './schemas';

export async function listProduits({ search = '', categorieId = '', includeInactive = false } = {}) {
  if (!USE_MOCK) {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (categorieId) params.set('categorie_id', categorieId);
    if (!includeInactive) params.set('actif', '1');
    const res = await apiFetch(`/api/produits?${params.toString()}`);
    return unwrapList(res).map(mapProduit);
  }

  await mockDelay();
  const db = readMockDb();
  const q = search.trim().toLowerCase();

  return db.produits
    .filter((p) => (includeInactive ? true : p.actif))
    .filter((p) => (categorieId ? p.categorieId === Number(categorieId) : true))
    .filter((p) =>
      q
        ? p.nom.toLowerCase().includes(q) || p.reference.toLowerCase().includes(q)
        : true
    )
    .map((p) => ({
      ...p,
      categorieNom: db.categories.find((c) => c.id === p.categorieId)?.nom || '—',
    }));
}

export async function getProduit(id) {
  if (!USE_MOCK) {
    return mapProduit(unwrapItem(await apiFetch(`/api/produits/${id}`)));
  }

  await mockDelay();
  const db = readMockDb();
  const produit = db.produits.find((p) => p.id === Number(id));
  if (!produit) {
    throw new ApiError('Produit introuvable.', { status: 404 });
  }
  return produit;
}

export async function createProduit(payload) {
  const fieldErrors = validateProduit(payload);
  if (Object.keys(fieldErrors).length > 0) {
    throw new ApiError('Veuillez corriger les champs du produit.', {
      status: 422,
      fieldErrors,
    });
  }

  if (!USE_MOCK) {
    const res = await apiFetch('/api/produits', {
      method: 'POST',
      body: JSON.stringify({
        nom: payload.nom,
        description: payload.description,
        categorie_id: Number(payload.categorieId ?? payload.categorie_id),
        prix_detail: Number(payload.prixDetail ?? payload.prix_detail),
        prix_gros: Number(payload.prixGros ?? payload.prix_gros),
        stock_minimum: Number(payload.stockMinimum ?? payload.stock_minimum ?? 0),
        quantite_initial: Number(payload.stockInitial ?? payload.quantite_initial ?? 0),
        agence_id: payload.agenceId ?? payload.agence_id ?? null,
      }),
    });
    return mapProduit(unwrapItem(res));
  }

  await mockDelay();
  const db = readMockDb();
  const stocks = {};
  for (const agence of db.agences) {
    stocks[agence.id] = Number(payload.stockInitial || 0);
  }

  const produit = {
    id: nextId(db.produits),
    nom: payload.nom.trim(),
    reference: payload.reference.trim().toUpperCase(),
    categorieId: Number(payload.categorieId),
    unite: payload.unite.trim(),
    description: String(payload.description || '').trim(),
    prixDetail: Number(payload.prixDetail),
    prixGros: Number(payload.prixGros),
    stockMinimum: Number(payload.stockMinimum),
    actif: true,
    stocks,
  };

  db.produits.unshift(produit);
  writeMockDb(db);
  return produit;
}

export async function updateProduit(id, payload) {
  const fieldErrors = validateProduit(payload);
  if (Object.keys(fieldErrors).length > 0) {
    throw new ApiError('Veuillez corriger les champs du produit.', {
      status: 422,
      fieldErrors,
    });
  }

  if (!USE_MOCK) {
    const res = await apiFetch(`/api/produits/${id}`, {
      method: 'PUT',
      body: JSON.stringify({
        nom: payload.nom,
        description: payload.description,
        categorie_id: Number(payload.categorieId ?? payload.categorie_id),
        prix_detail: Number(payload.prixDetail ?? payload.prix_detail),
        prix_gros: Number(payload.prixGros ?? payload.prix_gros),
        stock_minimum: Number(payload.stockMinimum ?? payload.stock_minimum ?? 0),
      }),
    });
    return mapProduit(unwrapItem(res));
  }

  await mockDelay();
  const db = readMockDb();
  const index = db.produits.findIndex((p) => p.id === Number(id));
  if (index === -1) {
    throw new ApiError('Produit introuvable.', { status: 404 });
  }

  db.produits[index] = {
    ...db.produits[index],
    nom: payload.nom.trim(),
    reference: payload.reference.trim().toUpperCase(),
    categorieId: Number(payload.categorieId),
    unite: payload.unite.trim(),
    description: String(payload.description || '').trim(),
    prixDetail: Number(payload.prixDetail),
    prixGros: Number(payload.prixGros),
    stockMinimum: Number(payload.stockMinimum),
  };

  writeMockDb(db);
  return db.produits[index];
}

export async function toggleProduitActif(id) {
  if (!USE_MOCK) {
    return mapProduit(unwrapItem(await apiFetch(`/api/produits/${id}/toggle`, { method: 'PATCH' })));
  }

  await mockDelay();
  const db = readMockDb();
  const produit = db.produits.find((p) => p.id === Number(id));
  if (!produit) {
    throw new ApiError('Produit introuvable.', { status: 404 });
  }
  produit.actif = !produit.actif;
  writeMockDb(db);
  return produit;
}

export async function listCategories() {
  if (!USE_MOCK) {
    return unwrapList(await apiFetch('/api/categories'));
  }
  await mockDelay();
  return readMockDb().categories;
}

export async function createCategorie(payload) {
  const fieldErrors = validateCategorie(payload);
  if (Object.keys(fieldErrors).length > 0) {
    throw new ApiError('Nom de catégorie requis.', { status: 422, fieldErrors });
  }

  if (!USE_MOCK) {
    return unwrapItem(await apiFetch('/api/categories', {
      method: 'POST',
      body: JSON.stringify(payload),
    }));
  }

  await mockDelay();
  const db = readMockDb();
  const categorie = {
    id: nextId(db.categories),
    nom: payload.nom.trim(),
    description: String(payload.description || '').trim(),
    actif: true,
  };
  db.categories.push(categorie);
  writeMockDb(db);
  return categorie;
}

export async function updateCategorie(id, payload) {
  const fieldErrors = validateCategorie(payload);
  if (Object.keys(fieldErrors).length > 0) {
    throw new ApiError('Nom de catégorie requis.', { status: 422, fieldErrors });
  }

  if (!USE_MOCK) {
    return unwrapItem(await apiFetch(`/api/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }));
  }

  await mockDelay();
  const db = readMockDb();
  const cat = db.categories.find((c) => c.id === Number(id));
  if (!cat) {
    throw new ApiError('Catégorie introuvable.', { status: 404 });
  }
  cat.nom = payload.nom.trim();
  cat.description = String(payload.description || '').trim();
  writeMockDb(db);
  return cat;
}

export async function deleteCategorie(id) {
  if (!USE_MOCK) {
    return apiFetch(`/api/categories/${id}`, { method: 'DELETE' });
  }

  await mockDelay();
  const db = readMockDb();
  const used = db.produits.some((p) => p.categorieId === Number(id));
  if (used) {
    throw new ApiError('Impossible : des produits utilisent encore cette catégorie.', {
      status: 422,
    });
  }
  db.categories = db.categories.filter((c) => c.id !== Number(id));
  writeMockDb(db);
  return { deleted: true };
}
