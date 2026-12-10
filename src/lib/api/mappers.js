export function unwrapList(res) {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.data?.data)) return res.data.data;
  return [];
}

export function unwrapItem(res) {
  if (res && typeof res === 'object') {
    if ('data' in res && res.data && typeof res.data === 'object' && !Array.isArray(res.data)) {
      return res.data;
    }
    if ('agence' in res && res.agence && typeof res.agence === 'object' && !Array.isArray(res.agence)) {
      return res.agence;
    }
  }
  return res;
}

export function mapAgence(a) {
  if (!a) return null;
  return {
    id: a.id,
    nom: a.nom ?? '',
    code: a.code ?? '',
    ville: a.ville ?? '',
    adresse: a.adresse ?? '',
    telephone: a.telephone ?? '',
    actif: Boolean(a.actif ?? true),
    estPrincipal: Boolean(a.est_principal ?? a.estPrincipal ?? false),
  };
}

export function mapProduit(p) {
  if (!p) return null;
  const stocksMap = {};
  if (Array.isArray(p.stocks)) {
    for (const s of p.stocks) {
      stocksMap[s.agence_id] = Number(s.quantite ?? 0);
    }
  } else if (p.stocks && typeof p.stocks === 'object') {
    Object.assign(stocksMap, p.stocks);
  }

  return {
    id: p.id,
    nom: p.nom,
    reference: p.reference || `PRD-${p.id}`,
    unite: p.unite || 'unité',
    categorieId: p.categorie_id ?? p.categorieId,
    categorieNom: p.categorie?.nom ?? p.categorieNom ?? '—',
    description: p.description || '',
    prixDetail: Number(p.prix_detail ?? p.prixDetail ?? 0),
    prixGros: Number(p.prix_gros ?? p.prixGros ?? 0),
    stockMinimum: Number(p.stock_minimum ?? p.stockMinimum ?? 0),
    actif: Boolean(p.actif ?? true),
    stocks: stocksMap,
  };
}

export function mapVente(v) {
  if (!v) return null;
  const modeRaw = String(v.mode_paiement ?? v.modePaiement ?? 'ESPECES').toUpperCase();
  const mode =
    modeRaw === 'MOBILE_MONEY' || modeRaw === 'MOMO'
      ? 'momo'
      : modeRaw === 'CREDIT'
        ? 'credit'
        : 'especes';

  const paiements = Array.isArray(v.paiements)
    ? v.paiements.map((p) => ({
        id: p.id,
        montant: Number(p.montant ?? 0),
        mode: String(p.mode || 'ESPECES').toLowerCase() === 'mobile_money' ? 'momo' : 'especes',
        reference: p.reference || '',
        date: p.date_paiement ?? p.date,
      }))
    : [];

  const total = Number(v.montant_total ?? v.total ?? 0);
  const remiseMontant = Number(v.montant_remise ?? v.remiseMontant ?? 0);
  const totalBrut = Number(v.montant_brut ?? v.totalBrut ?? total);
  const remisePourcent = Number(
    v.remise?.pourcentage ??
      v.remisePourcent ??
      (totalBrut > 0 && remiseMontant > 0
        ? Math.round((remiseMontant / totalBrut) * 10000) / 100
        : 0)
  );
  const montantPaye =
    mode === 'credit'
      ? paiements.reduce((s, p) => s + p.montant, 0)
      : total;

  return {
    id: v.id,
    numero: v.numero,
    agenceId: v.agence_id ?? v.agenceId,
    clientId: v.client_id ?? v.clientId ?? null,
    clientNom: v.client?.nom ?? v.clientNom ?? 'Client comptoir',
    remiseId: v.remise_id ?? v.remiseId ?? null,
    remisePourcent,
    modePaiement: mode,
    referencePaiement: v.reference_mobile_money ?? v.referencePaiement ?? '',
    remiseMontant,
    statut: String(v.statut ?? 'VALIDEE').toLowerCase(),
    totalBrut,
    total,
    montantPaye,
    soldeRestant: v.statut === 'ANNULEE' ? 0 : Math.max(0, total - montantPaye),
    dateEcheance: v.date_echeance ?? v.dateEcheance ?? null,
    motifAnnulation: v.motif_annulation ?? v.motifAnnulation ?? null,
    annuleAt: v.annulee_at ?? v.annuleAt ?? null,
    createdAt: v.date_vente ?? v.created_at ?? v.createdAt,
    paiements,
    lignes: Array.isArray(v.lignes)
      ? v.lignes.map((l) => ({
          produitId: l.produit_id ?? l.produitId,
          nom: l.produit?.nom ?? l.produit ?? l.nom ?? 'Produit',
          quantite: Number(l.quantite ?? 0),
          tarif: String(l.type_prix ?? l.tarif ?? 'DETAIL').toLowerCase(),
          prixUnitaire: Number(l.prix_unitaire ?? l.prixUnitaire ?? 0),
          sousTotal: Number(l.montant_ligne ?? l.sousTotal ?? 0),
        }))
      : [],
  };
}
