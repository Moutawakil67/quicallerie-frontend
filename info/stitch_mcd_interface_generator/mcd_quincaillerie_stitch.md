# MCD et brief d'interfaces — Application de gestion de quincaillerie

**Version 3.0 — Décembre 2026**
**Usage :** ce document sert de base à Google Stitch pour générer les interfaces. Il décrit les données (MCD), les rôles, les écrans et les prompts à utiliser.

---

## Partie A — Brief de design (à coller en tête de chaque prompt)

```
Application web responsive (mobile d'abord) de gestion de quincaillerie au Bénin.
Langue de l'interface : français. Devise : FCFA, format « 85 000 FCFA » (espace comme séparateur de milliers).
Dates au format JJ/MM/AAAA. Interface sobre et professionnelle, utilisable en plein soleil et sur petit écran.
Boutons principaux en couleur d'accent forte, zones de texte grandes, cibles tactiles d'au moins 44 px.
Rouge réservé aux alertes (reste dû, stock bas, rupture). Vert pour les succès.
Un indicateur « En ligne / Hors ligne » est visible en haut de chaque écran.
Chaque liste affiche un état vide, un chargement, une erreur et un accès refusé.
```

---

## Partie B — Modèle conceptuel de données (MCD)

### B.1 Entités et attributs

Les types sont indiqués entre parenthèses : texte, entier, montant (FCFA), date-heure, booléen, énumération.

**Sécurité et organisation**
- **Permission** : id, code (unique, ex. `ventes.creer`), libellé, description
- **Role** : id, code (ADMIN, RESPONSABLE, CAISSIER, MAGASINIER), libellé
- **Utilisateur** : id, nom, email (unique), mot de passe (haché), actif (booléen), dernière connexion (date-heure)
- **Agence** : id, nom (unique), adresse, téléphone, actif

**Catalogue et stock**
- **Categorie** : id, nom (unique), description
- **Produit** : id, nom, description, prix de détail (montant), prix de gros (montant), stock minimum (entier), actif
- **Stock** : quantité (entier), quantité réservée (entier). Une ligne par produit et par agence.
- **MouvementStock** : id, type (ENTREE, SORTIE), quantité (entier > 0), motif (texte), origine (VENTE, ANNULATION_VENTE, RECEPTION, TRANSFERT, RETOUR, PERTE, MANUEL), catégorie de motif (CASSE, VOL, PEREMPTION, AUTRE), date-heure

**Ventes et encaissements**
- **Vente** : id, numéro (unique, ex. `V-2026-000001`), date-heure, montant brut, montant remise, montant total, mode de paiement (ESPECES, MOBILE_MONEY, CREDIT), référence Mobile Money, date d'échéance, statut (VALIDEE, ANNULEE), motif d'annulation
- **LigneVente** : id, quantité (entier > 0), prix unitaire (montant, figé), type de prix (DETAIL, GROS), montant de la ligne
- **Paiement** : id, date-heure, montant, mode (ESPECES, MOBILE_MONEY), référence

**Clients**
- **Client** : id, nom, téléphone, adresse, type (PARTICULIER, MACON, ENTREPRENEUR, AUTRE), actif

**Devis et réservations**
- **Devis** : id, numéro, date, date de validité, montant total, statut (BROUILLON, VALIDE, EXPIRE)
- **LigneDevis** : id, quantité, prix unitaire, montant de la ligne
- **Reservation** : id, numéro, date de réservation, date d'expiration, statut (ACTIVE, HONOREE, EXPIREE, ANNULEE)
- **LigneReservation** : id, quantité

**Fournisseurs et commandes**
- **Fournisseur** : id, nom, contact, actif
- **Commande** : id, numéro, date, statut (EN_ATTENTE, PARTIELLEMENT_LIVREE, TOTALEMENT_LIVREE)
- **LigneCommande** : id, quantité commandée, quantité reçue, prix unitaire

**Transferts, caisse et livraisons**
- **TransfertStock** : id, numéro, quantité, statut (EN_ATTENTE, VALIDE, ANNULE), date d'envoi, date de réception
- **Depense** : id, date, montant, libellé, catégorie
- **ClotureCaisse** : id, date, total espèces, total Mobile Money, total crédit, total dépenses, bénéfice net
- **BonLivraison** : id, numéro, adresse de livraison, nom du livreur, frais de livraison, statut (PREPARE, EN_ROUTE, LIVRE), date de livraison

**Retours**
- **Retour** : id, date, type (CLIENT, FOURNISSEUR), quantité, motif, décision (REMBOURSEMENT, ECHANGE, pour les retours clients)

### B.2 Relations

Lecture : « un A … plusieurs B ». Les cardinalités sont données en MCD : (min,max) côté entité.

| Relation | Entités | Cardinalités | Sens |
|---|---|---|---|
| Attribuer | Permission ↔ Role | (0,n) ↔ (0,n) | Un rôle a plusieurs permissions, une permission sert à plusieurs rôles |
| Posséder | Role → Utilisateur | (1,1) ↔ (0,n) | Un utilisateur a exactement un rôle |
| Affecter | Agence → Utilisateur | (0,1) ↔ (0,n) | Un utilisateur est rattaché à une agence au maximum. L'administrateur n'en a aucune |
| Classer | Categorie → Produit | (0,n) ↔ (1,1) | Un produit a une seule catégorie |
| Stocker | Produit ↔ Agence | (0,n) ↔ (0,n) | Porte l'attribut quantité. Une ligne par couple produit/agence |
| Réaliser | Agence → Vente | (0,n) ↔ (1,1) | Une vente a lieu dans une seule agence |
| Enregistrer | Utilisateur → Vente | (0,n) ↔ (1,1) | La vente est validée par un seul utilisateur |
| Autoriser | Utilisateur → Vente | (0,n) ↔ (0,1) | La remise est approuvée par un seul utilisateur |
| Composer | Vente → LigneVente | (1,1) ↔ (1,n) | Une vente a au moins une ligne |
| Concerner | Produit → LigneVente | (0,n) ↔ (1,1) | Une ligne porte sur un seul produit |
| Acheter | Client → Vente | (0,n) ↔ (0,1) | Une vente peut être rattachée à un client. Obligatoire pour une vente à crédit |
| Régler | Vente → Paiement | (1,1) ↔ (0,n) | Une vente à crédit reçoit plusieurs paiements |
| Encaisser | Utilisateur → Paiement | (0,n) ↔ (1,1) | Le paiement est encaissé par un seul utilisateur |
| Demander | Client → Devis | (0,n) ↔ (0,1) | Un devis concerne un client au maximum |
| Composer | Devis → LigneDevis | (1,1) ↔ (1,n) | Un devis a au moins une ligne |
| Établir | Utilisateur → Devis | (0,n) ↔ (1,1) | |
| Faire | Client → Reservation | (0,n) ↔ (1,1) | |
| Dans | Agence → Reservation | (0,n) ↔ (1,1) | |
| Composer | Reservation → LigneReservation | (1,1) ↔ (1,n) | |
| Fournir | Fournisseur ↔ Produit | (0,n) ↔ (0,n) | Porte un prix d'achat de référence (optionnel) |
| Passer | Fournisseur → Commande | (0,n) ↔ (1,1) | |
| Destiner | Agence → Commande | (0,n) ↔ (1,1) | Agence qui reçoit la livraison |
| Créer | Utilisateur → Commande | (0,n) ↔ (1,1) | |
| Composer | Commande → LigneCommande | (1,1) ↔ (1,n) | |
| Réceptionner | LigneCommande → MouvementStock | (0,1) ↔ (0,n) | Une réception partielle génère plusieurs mouvements |
| Concerner | TransfertStock → Produit | (1,1) ↔ (0,n) | Un bon de transfert porte sur un produit |
| Expédier | Agence → TransfertStock | (0,n) ↔ (1,1) | Agence source |
| Recevoir | Agence → TransfertStock | (0,n) ↔ (1,1) | Agence destinataire |
| Initier | Utilisateur → TransfertStock | (0,n) ↔ (1,1) | Magasinier de l'agence source |
| Valider | Utilisateur → TransfertStock | (0,n) ↔ (0,1) | Responsable de l'agence destinataire |
| Générer | TransfertStock → MouvementStock | (0,1) ↔ (0,n) | Un transfert génère deux mouvements, à la validation |
| Engager | Agence → Depense | (0,n) ↔ (1,1) | |
| Clôturer | Agence → ClotureCaisse | (0,n) ↔ (1,1) | Une clôture par agence et par jour |
| Livrer | Vente → BonLivraison | (0,1) ↔ (1,1) | Un bon de livraison par vente au maximum |
| Concerner | Produit → Retour | (0,n) ↔ (1,1) | |
| Rattacher | Vente → Retour | (0,n) ↔ (0,1) | Retour client |
| Renvoyer | Fournisseur → Retour | (0,n) ↔ (0,1) | Retour fournisseur |

**Mouvements de stock :** tout changement de quantité passe par un MouvementStock. Un mouvement porte toujours sur un produit et une agence, et est enregistré par un utilisateur.

### B.3 Valeurs calculées (affichées, jamais stockées)

- Stock disponible = quantité − quantité réservée
- Solde d'une vente à crédit = montant total − somme des paiements
- Reste dû d'un client = somme des soldes de ses ventes à crédit
- Score de fidélité = 0,40 × montant + 0,30 × fréquence + 0,30 × fiabilité (chaque critère ramené sur 0–100 sur les 12 derniers mois)
- Alerte de stock bas : quantité dans l'agence < stock minimum
- Chiffres du tableau de bord : CA, bénéfices, produits les plus vendus, top 10 clients

---

## Partie C — Rôles et accès

| Permission | Administrateur | Responsable | Caissier | Magasinier |
|---|---|---|---|---|
| Connexion, profil | Oui | Oui | Oui | Oui |
| Gérer les comptes employés | Oui | Non | Non | Non |
| Gérer les agences | Oui | Non | Non | Non |
| Gérer les catégories | Oui | Non | Non | Non |
| Consulter les produits | Oui | Oui | Oui | Oui |
| Créer et modifier les produits | Oui | Non | Non | Oui |
| Consulter le stock | Toutes agences | Son agence | Son agence | Son agence |
| Mouvements de stock (entrées, sorties, pertes) | Oui | Non | Non | Oui |
| Enregistrer une vente | Oui | Non | Oui | Non |
| Annuler une vente | Oui | Non | Non | Non |
| Consulter les ventes | Toutes agences | Son agence | Son agence | Non |
| Approuver une remise | Oui | Son agence | Non | Non |
| Gérer les clients | Oui | Non | Oui | Non |
| Encaisser un paiement de dette | Oui | Non | Oui | Non |
| Devis | Oui | Non | Oui | Non |
| Réservations | Oui | Son agence | Oui | Non |
| Libérer une réservation | Oui | Son agence | Non | Non |
| Gérer les fournisseurs | Oui | Non | Non | Non |
| Créer une commande fournisseur | Oui | Non | Non | Oui |
| Réceptionner une commande | Oui | Non | Non | Oui |
| Créer un transfert | Oui | Non | Non | Oui (son agence) |
| Valider un transfert | Oui | Oui (son agence) | Non | Non |
| Dépenses et clôture de caisse | Oui | Non | Oui | Non |
| Pertes et retours | Oui | Non | Oui (retours clients) | Oui |
| Bons de livraison | Oui | Non | Oui | Non |
| Tableau de bord global | Oui | Non | Non | Non |
| Tableau de bord agence | Oui | Oui | Oui | Oui |
| Paramètres (plafond remise, durée réservation) | Oui | Non | Non | Non |

*Matrice à valider avec le client.*

---

## Partie D — Écrans à générer

Chaque écran indique le rôle qui y accède, les données affichées, les actions et les états attendus. Les états communs sont : chargement, vide, erreur, accès refusé.

### D.1 Accès et tableau de bord

**1. Connexion** (tous)
- Champs : email, mot de passe
- Actions : se connecter
- États : chargement, erreur (identifiants incorrects), compte désactivé

**2. Tableau de bord administrateur** (Admin)
- Cartes : CA jour, semaine, mois ; bénéfices ; dépenses
- Listes : top 10 clients (avec score), produits les plus vendus, stocks bas, dettes en attente, commandes en cours, transferts en attente
- Filtre : toutes agences ou une agence

**3. Tableau de bord agence** (Responsable, Caissier, Magasinier)
- Mêmes indicateurs, limités à leur agence. Le magasinier voit surtout stocks bas, commandes et transferts. Le caissier voit ventes et dettes.

### D.2 Produits et stock

**4. Liste des produits**
- Colonnes : nom, catégorie, prix détail, prix gros, quantité dans l'agence, indicateur de stock bas (rouge)
- Actions : rechercher, filtrer par catégorie, ajouter
- États : vide (« Aucun produit »), chargement, erreur

**5. Fiche produit / formulaire**
- Champs : nom, description, catégorie, prix détail, prix gros, stock minimum
- Règle affichée : le prix de gros doit être ≤ au prix de détail (message d'erreur inline)
- Quantité par agence affichée en tableau

**6. Mouvements de stock** (Magasinier)
- Formulaire : type (entrée, sortie), produit, quantité, motif (casse, vol, péremption, autre, ou texte libre)
- Liste : historique des mouvements
- Erreur : quantité supérieure au disponible

**7. Alertes de stock** (Tous, filtré par agence)
- Liste : produit, quantité, stock minimum, agences en rupture
- Mention claire si le produit est disponible dans une autre agence

### D.3 Ventes

**8. Nouvelle vente (caisse)** (Caissier)
- Recherche produit, ajout au panier, quantités
- Choix du prix : détail ou gros
- Remise : champ (plafond affiché) ; statut « en attente d'approbation » si nécessaire
- Paiement : espèces, Mobile Money (avec référence), crédit (client obligatoire)
- Total affiché en gros, en bas de l'écran
- Actions : valider, générer le reçu PDF
- États : panier vide, erreur de stock insuffisant, succès avec lien vers le reçu

**9. Liste des ventes** (Admin, Responsable, Caissier)
- Colonnes : numéro, date, client, montant, mode, statut (validée en vert, annulée en gris)
- Filtres : date, mode, statut, agence

**10. Détail d'une vente**
- Lignes de vente, paiements, solde (si crédit)
- Actions : imprimer le reçu, annuler (Admin seulement, motif obligatoire dans une fenêtre de confirmation)

**11. Remises en attente d'approbation** (Responsable, Admin)
- Liste : vente, montant de la remise, demandeur
- Actions : approuver, refuser

### D.4 Clients et dettes

**12. Liste des clients**
- Colonnes : nom, téléphone, type, reste dû (rouge si > 0)
- Actions : ajouter, rechercher

**13. Fiche client**
- Informations, historique des achats (date, produits, montant, mode)
- Score de fidélité avec ses trois composantes

**14. Compte de dettes d'un client**
- Bloc haut : total des dettes, total payé, **reste dû en rouge et très visible**
- Liste : une ligne par vente à crédit (date, montant, paiements, solde)
- Prochaine échéance
- Action : enregistrer un paiement

**15. Enregistrer un paiement** (fenêtre)
- Champs : vente concernée, date, montant (≤ solde), mode, référence
- Affichage du nouveau solde après saisie
- Erreur : montant supérieur au solde

**16. Classement des meilleurs clients**
- Top 10 avec score et composantes
- Filtre : agence ou toutes les agences (Admin)
- État vide : « Pas encore assez de ventes pour établir le classement »

### D.5 Devis et réservations

**17. Liste des devis**
- Colonnes : numéro, client, date, validité, montant, statut
- Action : nouveau devis, imprimer en PDF, transformer en vente

**18. Éditeur de devis**
- Client (optionnel), lignes produit (quantité, prix), total
- Date de validité

**19. Liste des réservations**
- Colonnes : numéro, client, produits, date d'expiration (compte à rebours), statut
- Action : libérer (Admin, Responsable seulement)
- Réservation expirée en gris

**20. Création de réservation**
- Client, produits, quantités
- Mention : « Stock bloqué pendant 7 jours »

### D.6 Fournisseurs et approvisionnement

**21. Liste des fournisseurs** (Admin)
- Nom, contact, nombre de produits fournis

**22. Commandes fournisseurs**
- Liste : numéro, fournisseur, date, statut (en attente, partiellement livrée, totalement livrée)

**23. Création de commande**
- Fournisseur, lignes produit (quantité, prix), agence destinataire

**24. Réception de commande** (Magasinier)
- Lignes avec quantité commandée, reçue, quantité à recevoir maintenant
- Action : confirmer la réception (le stock est mis à jour)

### D.7 Transferts entre agences (phase 3)

**25. Liste des transferts**
- Onglets : envoyés, reçus en attente de validation
- Statut : en attente, validé, annulé

**26. Créer un transfert** (Magasinier)
- Produit, quantité (≤ stock disponible), agence destinataire
- Mention : « Le stock sera transféré après validation par l'agence destinataire »

**27. Valider un transfert** (Responsable de l'agence destinataire)
- Détails du bon, bouton valider ou refuser

### D.8 Pertes, retours et caisse

**28. Pertes et retours** (Magasinier, Caissier)
- Choix : perte, retour client, retour fournisseur
- Formulaire : produit, quantité, motif, décision (remboursement ou échange, pour les retours clients)

**29. Dépenses**
- Liste, ajout (date, montant, libellé, catégorie)

**30. Clôture de caisse** (Caissier)
- Totaux automatiques : espèces, Mobile Money, crédit, dépenses, bénéfice net
- Bouton : clôturer (figé après validation), exporter en PDF
- Erreur : caisse déjà clôturée pour aujourd'hui

**31. Bons de livraison** (Caissier)
- Liste : client, adresse, livreur, statut (préparé, en route, livré)
- Formulaire : client, adresse, produits, livreur, frais de livraison

### D.9 Administration

**32. Gestion des utilisateurs** (Admin)
- Liste : nom, email, rôle, agence, statut (actif ou désactivé)
- Formulaire : nom, email, rôle, agence
- Action : désactiver (pas de suppression)

**33. Agences** (Admin)
- Liste et formulaire : nom, adresse, téléphone, statut

**34. Catégories** (Admin)
- Liste et formulaire : nom, description

**35. Paramètres** (Admin)
- Plafond de remise (%), durée de réservation (jours)

**36. Accès refusé** (tous)
- Message : « Vous n'avez pas accès à cette page » avec retour au tableau de bord

---

## Partie E — Navigation par rôle

| Rôle | Menu principal |
|---|---|
| Administrateur | Tableau de bord, Ventes, Produits, Stock, Clients, Dettes, Devis, Réservations, Fournisseurs, Transferts, Caisse, Rapports, Administration |
| Responsable | Tableau de bord, Ventes, Produits, Stock, Clients, Réservations, Remises, Transferts (validation), Caisse |
| Caissier | Tableau de bord, Nouvelle vente, Ventes, Clients, Dettes, Devis, Réservations, Caisse, Livraisons |
| Magasinier | Tableau de bord, Produits, Stock, Mouvements, Alertes, Commandes, Réception, Transferts (création), Pertes et retours |

---

## Partie F — Prompts Stitch d'exemple

Coller le brief de la partie A en tête de chaque prompt.

**Prompt 1 : Nouvelle vente (caisse)**
```
Écran de caisse pour un caissier de quincaillerie, sur téléphone.
Haut : indicateur en ligne ou hors ligne, nom de l'agence.
Zone principale : recherche de produit, liste du panier avec quantité modifiable et prix (détail ou gros).
Bas fixe : total en gros, remise (avec plafond affiché), choix du mode de paiement (espèces, Mobile Money, crédit), bouton « Valider la vente ».
Afficher un état d'erreur « Stock insuffisant » sur une ligne, et un état « Panier vide ».
```

**Prompt 2 : Compte de dettes d'un client**
```
Écran de compte de dette d'un client débiteur, sur téléphone.
Bloc haut : total des dettes, total payé, et « Reste dû » en rouge très visible.
Liste : une carte par vente à crédit, avec date, montant, paiements reçus et solde restant.
Bouton flottant « Enregistrer un paiement ». Affichage de la prochaine échéance.
```

**Prompt 3 : Tableau de bord administrateur**
```
Tableau de bord de gestion pour le gérant d'une quincaillerie, version bureau puis téléphone.
Cartes en haut : CA du jour, de la semaine, du mois, bénéfice, dépenses.
Sections : top 10 clients avec score, produits les plus vendus, alertes de stock bas en rouge, dettes en attente, commandes fournisseurs en cours, transferts en attente.
Sélecteur d'agence en haut à droite.
```

---

## Partie G — Points à valider avant la génération

- Valeur du plafond de remise par défaut
- Paiements déjà reçus lors de l'annulation d'une vente à crédit
- Valeur neutre (50) de la composante fiabilité pour les clients sans crédit
- Le magasinier crée-t-il les commandes fournisseurs, ou seulement les réceptionne-t-il ?
