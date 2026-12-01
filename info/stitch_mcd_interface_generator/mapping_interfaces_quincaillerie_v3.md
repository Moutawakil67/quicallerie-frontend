# Mapping Général des Interfaces & Écrans — Quincaillerie Pro Bénin

**Projet :** Application de gestion commerciale et logistique de quincaillerie (Bénin)  
**Version :** 3.0 — Décembre 2026  
**Documentation source :** `cahier-des-charges-quincaillerie-v3.md` & `mcd-quincaillerie-stitch.md`  
**Total des écrans générés :** 38 écrans complets (36 écrans d'application + 2 maquettes de documents officiels)

---

## 🧭 Résumé Synthétique de l'Architecture

| Domaine / Module MCD | Écrans MCD | Rôles Principaux | Nombre d'écrans |
| :--- | :--- | :--- | :---: |
| **D.1 Accès & Tableaux de bord** | Écrans 1, 2, 3, 36 | Tous, Admin, Responsable, Caissier, Magasinier | 5 |
| **D.2 Produits, Stocks & Alertes** | Écrans 4, 5, 6, 7, 34 | Magasinier, Caissier, Responsable, Admin | 5 |
| **D.3 Cycle de Vente & Caisse** | Écrans 8, 9, 10, 11 | Caissier, Responsable, Admin | 4 |
| **D.4 Clients, Dettes & Fidélité** | Écrans 12, 13, 14, 15, 16 | Caissier, Admin, Responsable | 5 |
| **D.5 Devis & Réservations** | Écrans 17, 18, 19, 20 | Caissier, Responsable, Admin | 4 |
| **D.6 Fournisseurs & Réceptions** | Écrans 21, 22, 23, 24 | Magasinier, Admin | 4 |
| **D.7 Transferts inter-agences** | Écrans 25, 26, 27 | Magasinier, Responsable d'agence | 3 |
| **D.8 Pertes, Dépenses & Clôture** | Écrans 28, 29, 30, 31 | Caissier, Magasinier, Responsable | 6 |
| **D.9 Administration & Paramètres**| Écrans 32, 33, 35 | Administrateur Général | 3 |
| **Documents Officiels PDF & Impression** | Documents CDC §15 | Client, Caissier, Chauffeur, DGI | 2 |

---

## 📋 1. Classification par Modules Fonctionnels (MCD Partie D)

### Module D.1 — Accès, Authentification & Tableaux de Bord
| N° MCD | Titre de l'écran | ID Écran (DataStore) | Type de Shell | Rôles & Accès | Description & Règles Métier |
| :---: | :--- | :---: | :---: | :--- | :--- |
| **1** | Connexion & Authentification | `{{DATA:SCREEN:SCREEN_38}}` | `mobile_blank` | Tous les rôles | Authentification sécurisée email/mot de passe. Indicateur en ligne/hors ligne, blocage compte désactivé (R1). |
| **2** | Tableau de Bord - Direction | `{{DATA:SCREEN:SCREEN_86}}` | `mobile_tab` | Administrateur | Vue multi-agences : CA jour/sem/mois, bénéfice net, alertes critiques stocks, dettes, top clients. |
| **3a** | Tableau de Bord - Caissier | `{{DATA:SCREEN:SCREEN_34}}` | `mobile_tab` | Caissier | Indicateurs de session de caisse : total encaissé (espèces/MoMo), panier moyen, crédits en cours, accès rapide vente. |
| **3b** | Tableau de Bord - Magasinier | `{{DATA:SCREEN:SCREEN_36}}` | `mobile_tab` | Magasinier | Suivi des stocks physiques : réceptions attendues, alertes ruptures, transferts à préparer, sorties matériaux. |
| **36** | Accès Refusé - Sécurité | `{{DATA:SCREEN:SCREEN_32}}` | `mobile_stack` | Tous (Erreur 403) | Écran d'interdiction d'accès pour permissions insuffisantes (R2, R3) avec bouton de redirection dashboard. |

---

### Module D.2 — Catalogue Produits, Stock & Alertes
| N° MCD | Titre de l'écran | ID Écran (DataStore) | Type de Shell | Rôles & Accès | Description & Règles Métier |
| :---: | :--- | :---: | :---: | :--- | :--- |
| **4** | Catalogue & Alertes Stock | `{{DATA:SCREEN:SCREEN_80}}` | `mobile_tab` | Tous rôles | Liste des articles avec recherche plein texte, filtrage catégories, prix détail/gros et pastilles stocks bas. |
| **5** | Fiche & Formulaire Produit | `{{DATA:SCREEN:SCREEN_44}}` | `mobile_stack` | Magasinier, Admin | Création/édition d'article. Contrôle de validation bloquant : Prix Gros ≤ Prix Détail (R9). Seuil minimum. |
| **6** | Déclaration Mouvements Stock | `{{DATA:SCREEN:SCREEN_40}}` | `mobile_stack` | Magasinier, Admin | Enregistrement des entrées/sorties manuelles avec motif (casse, vol, péremption, ajustement quai). |
| **7** | Fiche Client *(section alertes stock)* / Alertes Dépôts | `{{DATA:SCREEN:SCREEN_48}}` | `mobile_tab` | Magasinier, Responsable | Visibilité des stocks critiques avec indication de disponibilité dans d'autres agences du réseau (R7). |
| **34**| Gestion des Catégories | `{{DATA:SCREEN:SCREEN_42}}` | `mobile_tab` | Administrateur | Organisation du catalogue (Fers à béton, Ciments, Peintures, Plomberie, Outillage, Électricité). |

---

### Module D.3 — Ventes, Encaissements & Remises
| N° MCD | Titre de l'écran | ID Écran (DataStore) | Type de Shell | Rôles & Accès | Description & Règles Métier |
| :---: | :--- | :---: | :---: | :--- | :--- |
| **8** | Caisse - Nouvelle Vente | `{{DATA:SCREEN:SCREEN_84}}` | `mobile_tab` | Caissier, Admin | Caisse tactile plein soleil : panier dynamique, bascule prix détail/gros, multi-paiement (Espèces, MoMo, Crédit). |
| **9** | Journal des Ventes | `{{DATA:SCREEN:SCREEN_52}}` | `mobile_tab` | Caissier, Resp., Admin | Historique des transactions horodatées, filtrage par statut (Validée, Annulée, Crédit) et mode d'encaissement. |
| **10**| Détail d'une Vente | `{{DATA:SCREEN:SCREEN_54}}` | `mobile_stack` | Caissier, Resp., Admin | Facture détaillée, lignes d'articles, solde dû. Dialogue modal d'annulation réservé à l'Admin avec motif (R16). |
| **11**| Remises en Attente | `{{DATA:SCREEN:SCREEN_50}}` | `mobile_tab` | Responsable, Admin | File d'approbation des remises commerciales dépassant le seuil caissier (R10), avec motif et validation instantanée. |

---

### Module D.4 — Clients, Carnet de Dettes & Fidélité
| N° MCD | Titre de l'écran | ID Écran (DataStore) | Type de Shell | Rôles & Accès | Description & Règles Métier |
| :---: | :--- | :---: | :---: | :--- | :--- |
| **12**| Liste des Clients | `{{DATA:SCREEN:SCREEN_22}}` | `mobile_tab` | Caissier, Resp., Admin | Répertoire des clients (Particuliers, Maçons, Entreprises BTP). Solde débiteur en rouge vif si > 0. |
| **13**| Fiche Client | `{{DATA:SCREEN:SCREEN_48}}` | `mobile_tab` | Caissier, Resp., Admin | Vue client 360° : historique d'achats, fiches de chantiers livrés, décomposition du score de fidélité. |
| **14**| Compte de Dettes Client | `{{DATA:SCREEN:SCREEN_82}}` | `mobile_tab` | Caissier, Resp., Admin | Carnet numérique de crédit : Total dettes, total réglé, Reste Dû en rouge imposant, échéancier des factures. |
| **15**| Enregistrement d'un Paiement de Dette | `{{DATA:SCREEN:SCREEN_20}}` | `mobile_stack` | Caissier, Admin | Encaissement partiel ou total sur facture à terme. Contrôle bloquant Montant ≤ Reste Dû, référence MoMo. |
| **16**| Classement Top 10 Clients Fidélité | `{{DATA:SCREEN:SCREEN_18}}` | `mobile_tab` | Admin, Responsable | Algorithme CDC §7.2 : Score = 0.40×Montant + 0.30×Fréquence + 0.30×Fiabilité. Filtre par agence ou national. |

---

### Module D.5 — Devis & Réservations Matériaux
| N° MCD | Titre de l'écran | ID Écran (DataStore) | Type de Shell | Rôles & Accès | Description & Règles Métier |
| :---: | :--- | :---: | :---: | :--- | :--- |
| **17**| Liste des Devis | `{{DATA:SCREEN:SCREEN_70}}` | `mobile_tab` | Caissier, Resp., Admin | Registre des devis chiffrés pour entrepreneurs BTP avec dates de validité et statuts (Brouillon, Validé, Expiré). |
| **18**| Éditeur de Devis & Conversion | `{{DATA:SCREEN:SCREEN_68}}` | `mobile_stack` | Caissier, Admin | Création rapide de devis (sans impact stock - R18) et conversion directe en vente de caisse en un clic. |
| **19**| Gestion des Réservations | `{{DATA:SCREEN:SCREEN_66}}` | `mobile_tab` | Responsable, Caissier | Suivi des stocks bloqués pendant 7 jours (R12). Compte à rebours J-x et libération manuelle (Admin/Resp). |
| **20**| Création de Réservation | `{{DATA:SCREEN:SCREEN_24}}` | `mobile_stack` | Caissier, Resp., Admin | Formulaire de réservation de matériaux avec notification de blocage temporaire du stock disponible. |

---

### Module D.6 — Fournisseurs & Approvisionnements Quai
| N° MCD | Titre de l'écran | ID Écran (DataStore) | Type de Shell | Rôles & Accès | Description & Règles Métier |
| :---: | :--- | :---: | :---: | :--- | :--- |
| **21**| Répertoire des Fournisseurs | `{{DATA:SCREEN:SCREEN_16}}` | `mobile_tab` | Magasinier, Admin | Annuaire des usines et importateurs (Ciments du Bénin, Fers d'Afrique, distributeurs d'outillage). |
| **22**| Commandes Fournisseurs | `{{DATA:SCREEN:SCREEN_74}}` | `mobile_tab` | Magasinier, Admin | Suivi des commandes d'approvisionnement : En attente, Partiellement livrée, Soldée. |
| **23**| Bon de Commande Fournisseur | `{{DATA:SCREEN:SCREEN_26}}` | `mobile_stack` | Magasinier, Admin | Création du bon d'achat avec prix négociés HT, agence de déchargement et quantités commandées. |
| **24**| Réception de Commande | `{{DATA:SCREEN:SCREEN_78}}` | `mobile_stack` | Magasinier | Contrôle physique quai : pointage quantité reçue vs commandée. Incrémentation immédiate du stock (R13). |

---

### Module D.7 — Logistique & Transferts Inter-Agences
| N° MCD | Titre de l'écran | ID Écran (DataStore) | Type de Shell | Rôles & Accès | Description & Règles Métier |
| :---: | :--- | :---: | :---: | :--- | :--- |
| **25**| Transferts Inter-Agences | `{{DATA:SCREEN:SCREEN_76}}` | `mobile_tab` | Magasinier, Resp., Admin | Vue des transferts en transit avec onglets d'envoi et de réception entre dépôts (Cotonou, Calavi, Parakou). |
| **26**| Bon de Transfert Inter-Agences | `{{DATA:SCREEN:SCREEN_30}}` | `mobile_stack` | Magasinier | Déclaration de départ de navette : sélection agence source/cible, chauffeur et contrôle stock disponible. |
| **27**| Validation Transfert (Règle R14) | `{{DATA:SCREEN:SCREEN_72}}` | `mobile_stack` | Responsable Destinataire | Validation quai à l'arrivée. Le stock source est décrémenté et la destination incrémentée à cet instant précis (R14). |

---

### Module D.8 — Pertes, Caisse Journalière & Livraisons Chantier
| N° MCD | Titre de l'écran | ID Écran (DataStore) | Type de Shell | Rôles & Accès | Description & Règles Métier |
| :---: | :--- | :---: | :---: | :--- | :--- |
| **28**| Pertes & Retours | `{{DATA:SCREEN:SCREEN_46}}` | `mobile_tab` | Magasinier, Caissier | Gestion des avaries chantier, retours clients (échange/avoir) et renvois de matériaux non conformes à l'usine. |
| **29**| Registre des Dépenses de Caisse | `{{DATA:SCREEN:SCREEN_14}}` | `mobile_tab` | Caissier, Resp., Admin | Enregistrement des décaissements d'exploitation (carburant camion benne, déchargement dockers, fournitures). |
| **30**| Clôture de Caisse Journalière | `{{DATA:SCREEN:SCREEN_62}}` | `mobile_tab` | Caissier, Admin | Bilan comptable de clôture : espèces réelles, MoMo, crédits accordés, dépenses et calcul du bénéfice net (R15). |
| **30b**| Historique et Rapport de Clôture | `{{DATA:SCREEN:SCREEN_58}}` | `mobile_stack` | Responsable, Admin | Procès-verbal officiel de clôture figé et horodaté, prêt pour audit comptable et archivage de direction. |
| **31a**| Bons de Livraison Chantier | `{{DATA:SCREEN:SCREEN_64}}` | `mobile_tab` | Caissier, Magasinier | Tableau de bord des expéditions par camion : Préparé quai, En route, Déchargé et Livré sur chantier (R19). |
| **31b**| Nouveau Bon de Livraison Chantier | `{{DATA:SCREEN:SCREEN_28}}` | `mobile_stack` | Caissier, Magasinier | Émission du bordereau avec chauffeur, immatriculation camion, adresse exacte chantier et frais de transport benne. |

---

### Module D.9 — Administration, Multi-Agences & Paramètres
| N° MCD | Titre de l'écran | ID Écran (DataStore) | Type de Shell | Rôles & Accès | Description & Règles Métier |
| :---: | :--- | :---: | :---: | :--- | :--- |
| **32**| Gestion des Utilisateurs et Rôles | `{{DATA:SCREEN:SCREEN_60}}` | `mobile_tab` | Administrateur | Gestion des comptes employés, affectation d'agence et attribution stricte des 4 rôles. Désactivation sans suppression (R8). |
| **33a**| Agences et Paramètres de Gestion | `{{DATA:SCREEN:SCREEN_56}}` | `mobile_tab` | Administrateur | Annuaire du réseau de distribution multi-agences et paramétrage des règles de vente. |
| **33b**| Fiche et Formulaire Agence | `{{DATA:SCREEN:SCREEN_10}}` | `mobile_tab` | Administrateur | Ajout/modification d'une agence (Nom, adresse dépôt, téléphone comptoir, statut actif/inactif). |
| **35**| Paramètres Généraux d'Administration| `{{DATA:SCREEN:SCREEN_8}}` | `mobile_tab` | Administrateur | Configuration centrale : plafonds de remises par rôle (3%, 8%, 12%), durée réservation (7j), TVA DGI (18%). |

---

### Module Documents Officiels d'Impression & Fiscalité (CDC §15)
| Réf CDC | Titre de l'écran | ID Écran (DataStore) | Format / Support | Description Normative |
| :---: | :--- | :---: | :---: | :--- |
| **CDC §15** | Aperçu Reçu Thermique 80mm | `{{DATA:SCREEN:SCREEN_6}}` | Papier 80mm ESC-POS | Ticket comptoir thermique : identification IFU/RCCM, articles avec TVA incluse, QR Code e-MECeF et réglage contraste thermique. |
| **CDC §15** | Aperçu Facture Normalisée A4 | `{{DATA:SCREEN:SCREEN_4}}` | Document A4 Officiel DGI | Facture légale République du Bénin : tampon « ACQUITTÉ », ventilation Groupe B 18%, signature cryptographique e-MECeF, décharge client. |

---

## 🗓️ 2. Répartition par Phases de Développement (CDC Section 18)

### 🟢 Phase 1 — Socle Opérationnel de Base
*Comprend l'authentification, les rôles stricts, le catalogue d'articles, les stocks, la caisse comptant et les tableaux de bord.*
- **Écran 1** : `{{DATA:SCREEN:SCREEN_38}}` — Connexion & Authentification
- **Écran 2** : `{{DATA:SCREEN:SCREEN_86}}` — Tableau de Bord Direction
- **Écran 3a** : `{{DATA:SCREEN:SCREEN_34}}` — Tableau de Bord Caissier
- **Écran 3b** : `{{DATA:SCREEN:SCREEN_36}}` — Tableau de Bord Magasinier
- **Écran 4** : `{{DATA:SCREEN:SCREEN_80}}` — Catalogue & Alertes Stock
- **Écran 5** : `{{DATA:SCREEN:SCREEN_44}}` — Fiche & Formulaire Produit
- **Écran 6** : `{{DATA:SCREEN:SCREEN_40}}` — Déclaration Mouvements Stock
- **Écran 8** : `{{DATA:SCREEN:SCREEN_84}}` — Caisse - Nouvelle Vente (Comptant)
- **Écran 9** : `{{DATA:SCREEN:SCREEN_52}}` — Journal des Ventes
- **Écran 10** : `{{DATA:SCREEN:SCREEN_54}}` — Détail d'une Vente & Annulation
- **Écran 34** : `{{DATA:SCREEN:SCREEN_42}}` — Gestion des Catégories
- **Écran 36** : `{{DATA:SCREEN:SCREEN_32}}` — Accès Refusé (Sécurité 403)

---

### 🟡 Phase 2 — Fonctionnalités Métier Avancées & Crédit BTP
*Comprend la gestion du carnet de crédit, les devis, les réservations 7 jours, les achats fournisseurs et les documents PDF.*
- **Écran 11** : `{{DATA:SCREEN:SCREEN_50}}` — Remises en Attente d'Approbation
- **Écran 12** : `{{DATA:SCREEN:SCREEN_22}}` — Liste des Clients
- **Écran 13** : `{{DATA:SCREEN:SCREEN_48}}` — Fiche Client 360°
- **Écran 14** : `{{DATA:SCREEN:SCREEN_82}}` — Compte de Dettes Client (Reste dû)
- **Écran 15** : `{{DATA:SCREEN:SCREEN_20}}` — Enregistrement Paiement Dette
- **Écran 16** : `{{DATA:SCREEN:SCREEN_18}}` — Classement Top 10 Clients Fidélité
- **Écran 17** : `{{DATA:SCREEN:SCREEN_70}}` — Liste des Devis
- **Écran 18** : `{{DATA:SCREEN:SCREEN_68}}` — Éditeur de Devis & Conversion Vente
- **Écran 19** : `{{DATA:SCREEN:SCREEN_66}}` — Gestion des Réservations (7 jours)
- **Écran 20** : `{{DATA:SCREEN:SCREEN_24}}` — Création de Réservation
- **Écran 21** : `{{DATA:SCREEN:SCREEN_16}}` — Répertoire des Fournisseurs
- **Écran 22** : `{{DATA:SCREEN:SCREEN_74}}` — Commandes Fournisseurs
- **Écran 23** : `{{DATA:SCREEN:SCREEN_26}}` — Bon de Commande Fournisseur
- **Écran 24** : `{{DATA:SCREEN:SCREEN_78}}` — Réception de Commande Quai
- **Écran 28** : `{{DATA:SCREEN:SCREEN_46}}` — Pertes & Retours Matériaux
- **Doc PDF 1** : `{{DATA:SCREEN:SCREEN_6}}` — Aperçu Reçu Thermique 80mm
- **Doc PDF 2** : `{{DATA:SCREEN:SCREEN_4}}` — Aperçu Facture Normalisée A4

---

### 🔵 Phase 3 — Réseau Multi-Agences, Caisse & Logistique Chantier
*Comprend le transit entre agences, les livraisons camions sur chantier, la clôture journalière et la gestion globale.*
- **Écran 25** : `{{DATA:SCREEN:SCREEN_76}}` — Transferts Inter-Agences (Suivi)
- **Écran 26** : `{{DATA:SCREEN:SCREEN_30}}` — Bon de Transfert Inter-Agences
- **Écran 27** : `{{DATA:SCREEN:SCREEN_72}}` — Validation Transfert Quai (R14)
- **Écran 29** : `{{DATA:SCREEN:SCREEN_14}}` — Registre des Dépenses de Caisse
- **Écran 30** : `{{DATA:SCREEN:SCREEN_62}}` — Clôture de Caisse Journalière
- **Écran 30b**: `{{DATA:SCREEN:SCREEN_58}}` — Historique et Rapport de Clôture
- **Écran 31a**: `{{DATA:SCREEN:SCREEN_64}}` — Bons de Livraison Chantier
- **Écran 31b**: `{{DATA:SCREEN:SCREEN_28}}` — Nouveau Bon de Livraison Chantier
- **Écran 32** : `{{DATA:SCREEN:SCREEN_60}}` — Gestion des Utilisateurs et Rôles
- **Écran 33a**: `{{DATA:SCREEN:SCREEN_56}}` — Agences et Paramètres de Gestion
- **Écran 33b**: `{{DATA:SCREEN:SCREEN_10}}` — Fiche et Formulaire Agence
- **Écran 35** : `{{DATA:SCREEN:SCREEN_8}}` — Paramètres Généraux d'Administration

---

## 🛠️ 3. Fichiers Techniques & Configuration Associés
Pour permettre à l'agent **Antigravity** de consommer l'ensemble de ces interfaces et de générer les composants React / Next.js ou Flutter correspondants, les fichiers de tokens suivants sont disponibles :
1. `{{DATA:DOCUMENT:DOCUMENT_2}}` : **`tokens.json`** — Standard W3C / DTCG (couleurs, surfaces, BTP, typographie, espacements et règles de gestion).
2. `{{DATA:DOCUMENT:DOCUMENT_3}}` : **`tailwind.config.js`** — Fichier de configuration Tailwind CSS clé-en-main avec classes sémantiques.
3. `{{DATA:DESIGN_SYSTEM:DESIGN_SYSTEM_1}}` : **Design System Quincaillerie Pro Bénin** — Tokens natifs Stitch.
