import { ROLES } from '../../config/constants';

const STORAGE_KEY = 'quincaillerie_pro_mock_db_v3';
let memoryStore = null;

const MOCK_SEED_AGENCIES = [
  {
    id: 1,
    nom: 'Dépôt Akpakpa (Principal)',
    ville: 'Cotonou',
    adresse: 'Zone Industrielle Akpakpa',
    telephone: '+229 21 30 00 01',
    actif: true,
  },
  {
    id: 2,
    nom: 'Agence Cadjèhoun',
    ville: 'Cotonou',
    adresse: 'Boulevard de la Marina, Cadjèhoun',
    telephone: '+229 21 30 00 02',
    actif: true,
  },
  {
    id: 3,
    nom: 'Dépôt Parakou',
    ville: 'Parakou',
    adresse: 'Route de Malanville, Parakou',
    telephone: '+229 23 61 00 03',
    actif: true,
  },
];

function createSeedData() {
  const now = new Date();
  const iso = (hoursAgo) =>
    new Date(now.getTime() - hoursAgo * 3600 * 1000).toISOString();
  const futureDate = (days) =>
    new Date(now.getTime() + days * 24 * 3600 * 1000).toISOString().slice(0, 10);
  const pastDate = (days) =>
    new Date(now.getTime() - days * 24 * 3600 * 1000).toISOString().slice(0, 10);

  return {
    agences: MOCK_SEED_AGENCIES.map((a) => ({ ...a })),
    parametres: {
      nomEntreprise: 'Quincaillerie Pro Bénin',
      ifu: '3202612345678',
      rccm: 'RB/COT/26/B/1042',
      tvaTaux: 18,
      dureeReservationJours: 7,
      plafondRemiseCaissier: 3,
      plafondRemiseResponsable: 8,
      plafondRemiseAdmin: 12,
    },
    categories: [
      { id: 1, nom: 'Ciments & Liants', description: 'Ciment gris, blanc et chaux', actif: true },
      { id: 2, nom: 'Fers & Métaux', description: 'Fers à béton HA, tôles et profilés', actif: true },
      { id: 3, nom: 'Peintures', description: 'Peintures bâtiment et solvants', actif: true },
      { id: 4, nom: 'Plomberie', description: 'Tubes PVC, raccords et robinetterie', actif: true },
      { id: 5, nom: 'Outillage', description: 'Brouettes, pelles, marteaux et disques', actif: true },
      { id: 6, nom: 'Électricité', description: 'Câbles, disjoncteurs et luminaires', actif: true },
    ],
    produits: [
      {
        id: 1,
        reference: 'CIM-325',
        nom: 'Ciment Bouclier 32.5R (50 kg)',
        categorieId: 1,
        unite: 'sac',
        description: 'Sac de ciment Portland composé 50 kg pour maçonnerie générale.',
        prixDetail: 4200,
        prixGros: 3950,
        stockMinimum: 40,
        actif: true,
        stocks: { 1: 120, 2: 18, 3: 65 },
      },
      {
        id: 2,
        reference: 'FER-HA12',
        nom: 'Fer à béton HA 12 mm (barre 12 m)',
        categorieId: 2,
        unite: 'barre',
        description: 'Acier haute adhérence pour ferraillage de poutres et poteaux.',
        prixDetail: 5800,
        prixGros: 5400,
        stockMinimum: 30,
        actif: true,
        stocks: { 1: 12, 2: 0, 3: 48 },
      },
      {
        id: 3,
        reference: 'PEI-20L',
        nom: 'Peinture Acrylique Mat Blanc (20 L)',
        categorieId: 3,
        unite: 'seau',
        description: 'Peinture intérieure/extérieure haut pouvoir couvrant.',
        prixDetail: 26500,
        prixGros: 24500,
        stockMinimum: 8,
        actif: true,
        stocks: { 1: 14, 2: 5, 3: 3 },
      },
      {
        id: 4,
        reference: 'PVC-110',
        nom: 'Tube PVC Évacuation Ø110 mm (4 m)',
        categorieId: 4,
        unite: 'tube',
        description: 'Tube PVC rigide pour évacuation eaux usées.',
        prixDetail: 4900,
        prixGros: 4500,
        stockMinimum: 15,
        actif: true,
        stocks: { 1: 0, 2: 24, 3: 19 },
      },
      {
        id: 5,
        reference: 'OUT-BRO',
        nom: 'Brouette Chantier Roue Pleine',
        categorieId: 5,
        unite: 'unité',
        description: 'Cuve acier renforcée 90 L avec pneu increvable.',
        prixDetail: 32000,
        prixGros: 29500,
        stockMinimum: 5,
        actif: true,
        stocks: { 1: 7, 2: 2, 3: 6 },
      },
      {
        id: 6,
        reference: 'ELE-25',
        nom: 'Câble VGV 3x2.5 mm² (rouleau 100 m)',
        categorieId: 6,
        unite: 'rouleau',
        description: 'Câble électrique cuivre rigide pour prises de courant.',
        prixDetail: 48000,
        prixGros: 45000,
        stockMinimum: 6,
        actif: true,
        stocks: { 1: 9, 2: 4, 3: 8 },
      },
    ],
    clients: [
      {
        id: 1,
        nom: 'Entreprise BTP Atlantique',
        telephone: '+229 97 11 22 33',
        adresse: 'Zone Industrielle Akpakpa, Cotonou',
        type: 'entrepreneur',
        agenceId: 1,
      },
      {
        id: 2,
        nom: 'Koffi Soglo (Maçon)',
        telephone: '+229 96 45 78 12',
        adresse: 'Fidjrossè, Cotonou',
        type: 'macon',
        agenceId: 1,
      },
      {
        id: 3,
        nom: 'Gérard Hounkpatin',
        telephone: '+229 95 30 40 50',
        adresse: 'Calavi Kpota',
        type: 'particulier',
        agenceId: 2,
      },
      {
        id: 4,
        nom: 'Société Chantier Nord',
        telephone: '+229 94 88 77 66',
        adresse: 'Quartier Albarika, Parakou',
        type: 'entrepreneur',
        agenceId: 3,
      },
    ],
    mouvements: [
      {
        id: 1,
        produitId: 1,
        agenceId: 1,
        type: 'entree',
        motif: 'approvisionnement',
        quantite: 80,
        note: 'Livraison usine NOCIBE',
        auteur: 'Koffi Mensah',
        createdAt: iso(18),
      },
      {
        id: 2,
        produitId: 2,
        agenceId: 1,
        type: 'sortie',
        motif: 'casse',
        quantite: 3,
        note: 'Barres tordues au déchargement',
        auteur: 'Koffi Mensah',
        createdAt: iso(6),
      },
    ],
    ventes: [
      {
        id: 1,
        numero: 'VNT-2026-001',
        agenceId: 1,
        caissierId: 3,
        caissierNom: 'Aïcha Dossou',
        clientId: 1,
        clientNom: 'Entreprise BTP Atlantique',
        modePaiement: 'especes',
        referencePaiement: '',
        remisePourcent: 0,
        remiseMontant: 0,
        statut: 'validee',
        totalBrut: 125400,
        total: 125400,
        montantPaye: 125400,
        soldeRestant: 0,
        dateEcheance: null,
        dateSolde: iso(5),
        paiements: [],
        lignes: [
          {
            produitId: 1,
            nom: 'Ciment Bouclier 32.5R (50 kg)',
            quantite: 20,
            tarif: 'gros',
            prixUnitaire: 3950,
            sousTotal: 79000,
          },
          {
            produitId: 2,
            nom: 'Fer à béton HA 12 mm (barre 12 m)',
            quantite: 8,
            tarif: 'detail',
            prixUnitaire: 5800,
            sousTotal: 46400,
          },
        ],
        motifAnnulation: null,
        annulePar: null,
        annuleAt: null,
        createdAt: iso(2),
      },
      {
        id: 2,
        numero: 'VNT-2026-002',
        agenceId: 1,
        caissierId: 3,
        caissierNom: 'Aïcha Dossou',
        clientId: 2,
        clientNom: 'Koffi Soglo (Maçon)',
        modePaiement: 'credit',
        referencePaiement: '',
        remisePourcent: 0,
        remiseMontant: 0,
        statut: 'validee',
        totalBrut: 85000,
        total: 85000,
        montantPaye: 45000,
        soldeRestant: 40000,
        dateEcheance: futureDate(14),
        dateSolde: null,
        paiements: [
          {
            id: 1,
            montant: 20000,
            mode: 'especes',
            reference: '',
            date: iso(48),
            auteur: 'Aïcha Dossou',
          },
          {
            id: 2,
            montant: 25000,
            mode: 'momo',
            reference: 'MOMO-884210',
            date: iso(12),
            auteur: 'Aïcha Dossou',
          },
        ],
        lignes: [
          {
            produitId: 3,
            nom: 'Peinture Acrylique Mat Blanc (20 L)',
            quantite: 2,
            tarif: 'detail',
            prixUnitaire: 26500,
            sousTotal: 53000,
          },
          {
            produitId: 5,
            nom: 'Brouette Chantier Roue Pleine',
            quantite: 1,
            tarif: 'detail',
            prixUnitaire: 32000,
            sousTotal: 32000,
          },
        ],
        motifAnnulation: null,
        annulePar: null,
        annuleAt: null,
        createdAt: iso(72),
      },
    ],
    remises: [
      {
        id: 1,
        agenceId: 1,
        clientNom: 'Entreprise BTP Atlantique',
        demandeur: 'Aïcha Dossou',
        montantBrut: 240000,
        pourcentage: 6,
        montantRemise: 14400,
        motif: 'Commande lot chantier Akpakpa (20 sacs + câbles)',
        statut: 'en_attente',
        traitePar: null,
        createdAt: iso(3),
      },
    ],
    devis: [
      {
        id: 1,
        numero: 'DEV-2026-001',
        agenceId: 1,
        clientId: 1,
        clientNom: 'Entreprise BTP Atlantique',
        dateValidite: futureDate(15),
        statut: 'valide',
        total: 143750,
        lignes: [
          {
            produitId: 1,
            nom: 'Ciment Bouclier 32.5R (50 kg)',
            quantite: 25,
            tarif: 'gros',
            prixUnitaire: 3950,
            sousTotal: 98750,
          },
          {
            produitId: 6,
            nom: 'Câble VGV 3x2.5 mm² (rouleau 100 m)',
            quantite: 1,
            tarif: 'gros',
            prixUnitaire: 45000,
            sousTotal: 45000,
          },
        ],
        createdAt: iso(24),
      },
    ],
    reservations: [
      {
        id: 1,
        numero: 'RES-2026-001',
        agenceId: 1,
        clientId: 2,
        clientNom: 'Koffi Soglo (Maçon)',
        produitId: 1,
        produitNom: 'Ciment Bouclier 32.5R (50 kg)',
        quantite: 15,
        statut: 'active',
        expireAt: futureDate(5),
        createdAt: iso(48),
      },
    ],
    fournisseurs: [
      {
        id: 1,
        nom: 'NOCIBE / Ciments du Bénin',
        telephone: '+229 21 33 44 55',
        email: 'commandes@nocibe.bj',
        ville: 'Onigbolo',
        produitsFournis: 'Ciment Bouclier 32.5R, 42.5R',
      },
      {
        id: 2,
        nom: 'Fers d’Afrique Distribution',
        telephone: '+229 21 30 99 88',
        email: 'quai@fersafrique.bj',
        ville: 'Cotonou Port',
        produitsFournis: 'Fer à béton HA 8/10/12/14, Tôles',
      },
    ],
    commandes: [
      {
        id: 1,
        numero: 'CMD-2026-001',
        agenceId: 1,
        fournisseurId: 2,
        fournisseurNom: 'Fers d’Afrique Distribution',
        statut: 'en_attente',
        total: 270000,
        lignes: [
          {
            produitId: 2,
            nom: 'Fer à béton HA 12 mm (barre 12 m)',
            quantiteCommandee: 50,
            quantiteRecue: 0,
            prixAchat: 5400,
          },
        ],
        createdAt: iso(30),
      },
    ],
    pertesRetours: [
      {
        id: 1,
        agenceId: 1,
        type: 'perte',
        produitId: 1,
        produitNom: 'Ciment Bouclier 32.5R (50 kg)',
        quantite: 2,
        motif: 'Sacs percés humidité quai',
        auteur: 'Koffi Mensah',
        createdAt: iso(20),
      },
    ],
    transferts: [
      {
        id: 1,
        numero: 'TRF-2026-001',
        agenceSourceId: 1,
        agenceSourceNom: 'Dépôt Akpakpa (Principal)',
        agenceCibleId: 2,
        agenceCibleNom: 'Agence Cadjèhoun',
        produitId: 1,
        produitNom: 'Ciment Bouclier 32.5R (50 kg)',
        quantite: 20,
        chauffeur: 'Roméo K.',
        immatriculation: 'BJ-4412-RB',
        statut: 'en_transit',
        creePar: 'Koffi Mensah',
        validePar: null,
        valideAt: null,
        createdAt: iso(4),
      },
    ],
    depenses: [
      {
        id: 1,
        agenceId: 1,
        categorie: 'carburant',
        libelle: 'Gasoil camion benne livraison Akpakpa',
        montant: 15000,
        auteur: 'Aïcha Dossou',
        date: now.toISOString().slice(0, 10),
        createdAt: iso(3),
      },
      {
        id: 2,
        agenceId: 1,
        categorie: 'manutention',
        libelle: 'Déchargement dockers ciment',
        montant: 8500,
        auteur: 'Aïcha Dossou',
        date: now.toISOString().slice(0, 10),
        createdAt: iso(1),
      },
    ],
    clotures: [
      {
        id: 1,
        numero: 'CLO-2026-001',
        agenceId: 1,
        agenceNom: 'Dépôt Akpakpa (Principal)',
        date: pastDate(1),
        totalEspeces: 215000,
        totalMomo: 65000,
        totalCredit: 40000,
        totalDepenses: 18000,
        beneficeNet: 262000,
        auteur: 'Aïcha Dossou',
        figee: true,
        createdAt: iso(24),
      },
    ],
    livraisons: [
      {
        id: 1,
        numero: 'BL-2026-001',
        venteId: 1,
        venteNumero: 'VNT-2026-001',
        agenceId: 1,
        clientNom: 'Entreprise BTP Atlantique',
        adresseChantier: 'Chantier R+2 Fidjrossè Plage',
        chauffeur: 'Moussa B.',
        immatriculation: 'BJ-7810-RB',
        fraisLivraison: 10000,
        statut: 'en_route',
        createdAt: iso(1),
      },
    ],
    utilisateurs: [
      {
        id: 1,
        nom: 'Sébastien Agossou',
        email: 'admin@quincaillerie.bj',
        motDePasse: 'admin123',
        role: ROLES.ADMIN,
        agenceId: 1,
        actif: true,
      },
      {
        id: 2,
        nom: 'Nadine Zinsou',
        email: 'responsable@quincaillerie.bj',
        motDePasse: 'resp123',
        role: ROLES.RESPONSABLE,
        agenceId: 2,
        actif: true,
      },
      {
        id: 3,
        nom: 'Aïcha Dossou',
        email: 'caissier@quincaillerie.bj',
        motDePasse: 'caisse123',
        role: ROLES.CAISSIER,
        agenceId: 1,
        actif: true,
      },
      {
        id: 4,
        nom: 'Koffi Mensah',
        email: 'magasinier@quincaillerie.bj',
        motDePasse: 'stock123',
        role: ROLES.MAGASINIER,
        agenceId: 1,
        actif: true,
      },
      {
        id: 5,
        nom: 'Félix Houéto',
        email: 'felix@quincaillerie.bj',
        motDePasse: 'felix123',
        role: ROLES.CAISSIER,
        agenceId: 1,
        actif: false,
      },
    ],
  };
}

export function readMockDb() {
  if (typeof localStorage === 'undefined') {
    if (!memoryStore) memoryStore = createSeedData();
    return memoryStore;
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // Ignore corrupted storage
  }
  const initial = createSeedData();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
  return initial;
}

export function writeMockDb(nextDb) {
  if (typeof localStorage === 'undefined') {
    memoryStore = nextDb;
    return;
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(nextDb));
}

export function resetMockDb() {
  const initial = createSeedData();
  writeMockDb(initial);
  return initial;
}

export function nextId(items) {
  return items.reduce((max, item) => Math.max(max, item.id || 0), 0) + 1;
}

export function getStockDisponible(db, produitId, agenceId) {
  const produit = db.produits.find((p) => p.id === Number(produitId));
  if (!produit) return 0;
  const total = Number(produit.stocks?.[agenceId] ?? 0);
  const today = new Date().toISOString().slice(0, 10);

  const reserve = (db.reservations || [])
    .filter(
      (r) =>
        r.produitId === Number(produitId) &&
        r.agenceId === Number(agenceId) &&
        r.statut === 'active' &&
        r.expireAt >= today
    )
    .reduce((sum, r) => sum + Number(r.quantite || 0), 0);

  return Math.max(0, total - reserve);
}
