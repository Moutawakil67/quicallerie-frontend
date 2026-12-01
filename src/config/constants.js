export const ROLES = {
  ADMIN: 'admin',
  RESPONSABLE: 'responsable',
  CAISSIER: 'caissier',
  MAGASINIER: 'magasinier',
};

export const ROLE_LABELS = {
  admin: 'Administrateur',
  responsable: "Responsable d'agence",
  caissier: 'Caissier',
  magasinier: 'Magasinier',
};

export const REMISE_PLAFOND_PAR_ROLE = {
  caissier: 3,
  responsable: 8,
  admin: 12,
  magasinier: 0,
};

export const SALE_STATUSES = {
  validee: { label: 'Validée', tone: 'success' },
  annulee: { label: 'Annulée', tone: 'danger' },
};

export const CLIENT_TYPES = [
  { value: 'particulier', label: 'Particulier' },
  { value: 'macon', label: 'Maçon' },
  { value: 'entrepreneur', label: 'Entrepreneur BTP' },
  { value: 'autre', label: 'Autre' },
];

export const PAYMENT_MODES = [
  { value: 'especes', label: 'Espèces (FCFA)' },
  { value: 'momo', label: 'Mobile Money (MTN / Moov / Celtiis)' },
  { value: 'credit', label: 'Crédit (vente à terme)' },
];

export const MOMO_OPERATORS = [
  { value: 'MTN MoMo', label: 'MTN MoMo' },
  { value: 'Moov Flooz', label: 'Moov Flooz' },
  { value: 'Celtiis Cash', label: 'Celtiis Cash' },
];

export const MOVEMENT_MOTIFS = [
  { value: 'approvisionnement', label: 'Approvisionnement quai', type: 'entree' },
  { value: 'ajustement_plus', label: 'Ajustement inventaire (+)', type: 'entree' },
  { value: 'casse', label: 'Casse / avarie chantier', type: 'sortie' },
  { value: 'vol', label: 'Manquant / vol constaté', type: 'sortie' },
  { value: 'peremption', label: 'Péremption / lot abîmé', type: 'sortie' },
  { value: 'ajustement_moins', label: 'Ajustement inventaire (-)', type: 'sortie' },
];

export const PERTE_RETOUR_TYPES = [
  { value: 'perte', label: 'Perte / avarie (sortie stock)', impact: -1 },
  { value: 'retour_client', label: 'Retour client (entrée stock)', impact: 1 },
  { value: 'retour_fournisseur', label: 'Retour fournisseur (sortie stock)', impact: -1 },
];

export const DEVIS_STATUTS = {
  brouillon: { label: 'Brouillon', tone: 'neutral' },
  valide: { label: 'Validé', tone: 'info' },
  converti: { label: 'Converti en vente', tone: 'success' },
  expire: { label: 'Expiré', tone: 'danger' },
};

export const RESERVATION_STATUTS = {
  active: { label: 'Active (7j)', tone: 'info' },
  honoree: { label: 'Honorée', tone: 'success' },
  expiree: { label: 'Expirée', tone: 'warning' },
  annulee: { label: 'Annulée / Libérée', tone: 'danger' },
};

export const COMMANDE_STATUTS = {
  en_attente: { label: 'En attente', tone: 'warning' },
  partiellement_livree: { label: 'Partiellement livrée', tone: 'info' },
  totalement_livree: { label: 'Totalement livrée', tone: 'success' },
};

export const REMISE_STATUTS = {
  en_attente: { label: 'En attente', tone: 'warning' },
  approuvee: { label: 'Approuvée', tone: 'success' },
  refusee: { label: 'Refusée', tone: 'danger' },
};

export const TRANSFERT_STATUTS = {
  en_transit: { label: 'En transit', tone: 'warning' },
  valide: { label: 'Validé (réceptionné)', tone: 'success' },
  annule: { label: 'Annulé', tone: 'danger' },
};

export const LIVRAISON_STATUTS = {
  prepare: { label: 'Préparé quai', tone: 'warning' },
  en_route: { label: 'En route', tone: 'info' },
  livre: { label: 'Livré chantier', tone: 'success' },
};

export const DEPENSE_CATEGORIES = [
  { value: 'carburant', label: 'Carburant camion benne' },
  { value: 'manutention', label: 'Manutention / dockers' },
  { value: 'fournitures', label: 'Fournitures de bureau / boutique' },
  { value: 'autre', label: 'Autre charge exploitation' },
];

export const DEFAULT_AGENCIES = [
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
