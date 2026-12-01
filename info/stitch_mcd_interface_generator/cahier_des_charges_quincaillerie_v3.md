# Cahier des charges — Application de gestion de quincaillerie

**Version 3.0 — Décembre 2026** (remplace la version 2.0 de mai 2026)

---

## 0. Historique des modifications (v2.0 → v3.0)

| Sujet | Changement |
|---|---|
| Périmètre | Ajout des **devis**, des **réservations** et des **pertes/retours** |
| Rôles | Ajout du rôle **Responsable d'agence** (4 rôles au total) |
| Transferts | Le stock est décrémenté à la **validation** par le responsable destinataire |
| Réservations | Durée par défaut : **7 jours** |
| Remises | Plafond configurable, approuvées par l'**admin** ou le **responsable d'agence** |
| Annulation de vente | Réservée à l'**admin**, **motif obligatoire** ; une annulation de vente à crédit annule la dette |
| Prix | Le prix de gros doit être **inférieur ou égal** au prix de détail |
| Magasinier | Peut créer et modifier des produits, et voir le tableau de bord de son agence |
| Score de fidélité | Méthode de calcul définie (section 7) |

---

## 1. Présentation

L'application est accessible depuis un navigateur (ordinateur ou téléphone). Elle permet au propriétaire d'une quincaillerie de gérer son activité depuis un seul endroit : produits, stock, ventes, clients, dettes, fournisseurs, devis, réservations et agences.

Elle fonctionne aussi hors connexion (phase 3) : les opérations faites hors ligne sont enregistrées puis synchronisées au retour du réseau.

---

## 2. Rôles et accès

Chaque utilisateur a **un seul rôle**. Ses droits viennent uniquement de ce rôle. Le caissier, le magasinier et le responsable ne voient que leur agence.

### 2.1 Administrateur (patron ou gérant)
- Voit et contrôle toutes les agences
- Gère les comptes employés, les agences, les catégories
- Accède à tous les rapports, statistiques et au classement global des clients
- Seul rôle autorisé à **annuler une vente**
- Peut approuver les remises et libérer les réservations
- Configure les paramètres (plafond de remise, durée de réservation, etc.)

### 2.2 Responsable d'agence (nouveau rôle)
- Gère son agence uniquement
- Approuve les remises accordées dans son agence
- Libère les réservations de son agence
- Valide la réception des transferts de stock qui arrivent dans son agence
- Voit le tableau de bord de son agence

### 2.3 Caissier
- Enregistre les ventes (espèces, Mobile Money, crédit)
- Crée et modifie les clients
- Établit devis, réservations, bons de livraison
- Enregistre les paiements des clients débiteurs
- Génère reçus, factures, devis et relevés en PDF
- Réalise la clôture de caisse
- Consulte les stocks de son agence

### 2.4 Magasinier
- Crée et modifie les produits (prix, stock minimum)
- Gère les entrées et sorties de stock
- Réceptionne les livraisons des fournisseurs
- Crée les bons de transfert vers une autre agence
- Enregistre les pertes et les retours fournisseurs
- Suit les niveaux de stock et les alertes de son agence
- Voit le tableau de bord de son agence

---

## 3. Produits et stock

- Ajouter un produit : nom, description, catégorie, prix de détail, prix de gros, stock minimum
- Catégories : vis et boulons, peinture, plomberie, électricité, outillage, ciment, fer, etc.
- **Règle :** le prix de gros doit être inférieur ou égal au prix de détail. Sinon, l'enregistrement est refusé.
- Un produit retiré est **désactivé**, jamais supprimé
- Voir en un coup d'œil la quantité de chaque produit dans chaque agence
- **Alerte de stock bas :** affichée automatiquement quand la quantité passe sous le stock minimum
- **Alerte de rupture :** si un produit est épuisé dans une agence mais disponible dans une autre, l'application l'indique
- Le stock ne peut jamais devenir négatif : une vente ou une sortie qui dépasse le disponible est refusée

---

## 4. Ventes

### 4.1 Enregistrer une vente
Le caissier :
- sélectionne les produits et les quantités
- applique le prix de détail ou de gros selon le client
- accorde une remise, si elle est approuvée (section 4.3)
- choisit le mode de paiement : **Espèces**, **Mobile Money** (MTN Money, Moov Money…) ou **Crédit** (vente à terme)
- génère le reçu ou la facture en PDF

Dès que la vente est validée, le stock se met à jour automatiquement.

**Vente à crédit :** un client identifié est obligatoire. Le solde de la vente est calculé à partir des paiements reçus.

### 4.2 Annuler une vente
- **Seul l'administrateur** peut annuler une vente
- **Motif obligatoire**
- Le stock est restauré (mouvement d'entrée inverse)
- Une vente annulée n'est jamais supprimée : son statut passe à « annulée »
- **Vente à crédit annulée :** la dette associée est annulée. Les paiements déjà reçus sur cette vente sont à traiter (point à confirmer, section 10)

### 4.3 Remises
- Une remise ne peut pas dépasser le **plafond** configuré par l'administrateur (valeur à fixer, proposition : 10 % du montant brut)
- Elle doit être **approuvée** par l'administrateur ou le responsable de l'agence
- Chaque remise est tracée : qui l'a accordée et qui l'a approuvée

---

## 5. Devis (phase 2)

- Un maçon ou un entrepreneur demande un devis. Le caissier prépare la liste des produits, les quantités et les prix.
- Un devis a une date de validité.
- Le devis peut être imprimé ou enregistré en PDF.
- **Un devis ne modifie jamais le stock.** Il peut être transformé en vente.

---

## 6. Réservations (phase 2)

- Un client réserve des produits avant de venir payer.
- **Durée par défaut : 1 semaine (7 jours).**
- Pendant cette durée, le stock est **bloqué** pour ce client : le stock disponible = stock total − stock réservé.
- Une réservation expirée libère automatiquement son stock.
- **Libération manuelle :** réservée à l'administrateur et au responsable de l'agence.
- Statuts : active, honorée (convertie en vente), expirée, annulée.

---

## 7. Clients et classement des meilleurs clients (phase 2)

### 7.1 Fiche client
Nom, téléphone, adresse, type (particulier, maçon, entrepreneur, autre). Historique complet des achats : dates, produits, montants, modes de paiement.

### 7.2 Score de fidélité (méthode retenue)

Chaque client reçoit un score de 0 à 100 :

**Score = 0,40 × A + 0,30 × B + 0,30 × C**

Les trois critères sont calculés sur les **12 derniers mois** :

| Critère | Poids | Calcul (chaque composante est ramenée sur 0–100) |
|---|---|---|
| **A — Montant** | 40 % | Montant total des ventes validées du client ÷ montant du meilleur client de la portée × 100 |
| **B — Fréquence** | 30 % | Nombre de ventes validées du client ÷ nombre de ventes du client le plus fréquent de la portée × 100 |
| **C — Fiabilité de paiement** | 30 % | Part des ventes à crédit soldées au plus tard à leur date d'échéance × 100 |

**Précisions :**
- La **portée** est l'agence (vue par agence) ou l'ensemble des agences (vue globale). Le « meilleur client » est déterminé dans la portée choisie.
- **Client sans vente à crédit :** composante C fixée à 50 (neutre), pour ne pas pénaliser ni avantager un client qui paie comptant. Valeur à confirmer.
- **Client sans achat sur 12 mois :** score de 0.
- En cas d'égalité, le client au montant total le plus élevé est classé devant.
- Le score est **calculé à la lecture**, jamais stocké.
- Le **Top 10** s'affiche sur le tableau de bord.

---

## 8. Compte de dettes des clients débiteurs (phase 2)

Chaque client qui achète à crédit a un compte de dette : un carnet de crédit numérique.

**Vue globale :** montant total des dettes, total déjà payé, reste dû (affiché en rouge).

**Détail par vente à crédit :** date, montant, paiements reçus, solde restant. Chaque vente à crédit est une ligne distincte.

**Enregistrer un paiement :** le caissier saisit la date, le montant et le mode (espèces ou Mobile Money). Le nouveau solde est calculé automatiquement. Un paiement ne peut pas dépasser le solde restant.

**Exemple :** Koffi Mensah doit 85 000 FCFA. Il paie 20 000, puis 15 000, puis 10 000. Total payé : 45 000. Reste dû : **40 000 FCFA** (affiché en rouge). Prochaine échéance : 01/06/2026.

---

## 9. Fournisseurs et commandes (phase 2)

- Fiche fournisseur : nom, contact, liste des produits fournis
- Bon de commande : produits, quantités, prix
- Statut de la commande : en attente, partiellement livrée, totalement livrée (calculé à partir des réceptions)
- **Réception :** le magasinier confirme les quantités reçues. Le stock est mis à jour automatiquement.
- Historique de toutes les commandes par fournisseur

---

## 10. Pertes et retours (phase 2)

- **Produit abîmé ou perdu :** le magasinier enregistre le motif (casse, vol, péremption, autre). Le stock est diminué.
- **Retour client :** un produit défectueux peut être remboursé ou échangé. Le stock est augmenté.
- **Retour fournisseur :** un produit défectueux reçu est renvoyé avec un bon de retour. Le stock est diminué.

---

## 11. Multi-agences et transferts de stock (phase 3)

Chaque utilisateur (sauf l'administrateur) est rattaché à **une seule agence**.

**Déroulement :**
1. Le magasinier de l'agence qui envoie crée le bon de transfert (produit, quantité, agence destinataire). Le bon est **en attente**. Le stock n'est pas encore modifié.
2. Le responsable de l'agence destinataire **valide** la réception.
3. **À la validation uniquement**, le stock de l'agence source diminue et celui de l'agence destinataire augmente.
4. Tout est enregistré dans l'historique.

Un transfert peut être annulé tant qu'il n'est pas validé.

**Comparaison des ventes entre agences (phase 3) :** produits les mieux vendus par agence, chiffre d'affaires par agence, produits qui se vendent peu. L'application suggère les produits à envoyer en priorité, par exemple : « Le ciment Portland se vend 5 fois plus à Cotonou qu'à Parakou. Il est conseillé de renforcer le stock à Cotonou. »

---

## 12. Tableau de bord

| Indicateur | Administrateur | Responsable | Caissier | Magasinier |
|---|---|---|---|---|
| CA du jour, semaine, mois | Toutes agences | Son agence | Son agence | — |
| Bénéfices et dépenses | Toutes agences | Son agence | — | — |
| Top 10 meilleurs clients | Global ou par agence | Son agence | — | — |
| Produits les plus vendus | Toutes agences | Son agence | Son agence | — |
| Stocks bas et ruptures | Toutes agences | Son agence | Son agence | Son agence |
| Dettes en attente | Toutes agences | Son agence | Son agence | — |
| Commandes fournisseurs en cours | Toutes agences | Son agence | — | Son agence |
| Transferts en attente de validation | Toutes agences | Son agence | — | Son agence |

*Le tableau de bord de base (phase 1) affiche le CA, les produits les plus vendus et les stocks bas. Les autres indicateurs s'ajoutent avec les phases suivantes.*

---

## 13. Livraisons à domicile et sur chantier (phase 3)

- Bon de livraison : nom du client, adresse, produits, quantités, nom du livreur
- Statuts : préparé, en route, livré
- Les frais de livraison peuvent être ajoutés à la facture

---

## 14. Caisse journalière (phase 3)

À la fin de chaque journée, le caissier clôture la caisse :
- total des ventes en espèces
- total des ventes par Mobile Money
- total des ventes à crédit
- total des dépenses de la journée
- bénéfice net de la journée

**Une seule clôture par agence et par jour.** Une fois validée, la clôture est figée. Le rapport peut être imprimé ou enregistré en PDF.

---

## 15. Documents PDF

| Document | Utilisation | Phase |
|---|---|---|
| Facture / reçu | Remis au client après achat | 2 |
| Devis | Estimation avant achat | 2 |
| Relevé de dette | Compte détaillé d'un client débiteur | 2 |
| Bon de commande | Envoyé au fournisseur | 2 |
| Bon de livraison | Accompagne une livraison | 3 |
| Bon de transfert | Transfert entre agences | 3 |
| Rapport de caisse | Clôture journalière | 3 |

---

## 16. Mode hors ligne (phase 3)

En cas de coupure de courant ou de réseau, on peut continuer à :
- enregistrer des ventes
- consulter les stocks
- enregistrer des paiements de dettes
- gérer les clients

Un indicateur visible indique l'état de la connexion. Au retour du réseau, les données sont synchronisées automatiquement. Chaque opération créée hors ligne porte un identifiant unique, pour éviter les doublons.

---

## 17. Règles de gestion consolidées

| Code | Règle |
|---|---|
| R1 | Connexion par email et mot de passe. Un compte désactivé est refusé. |
| R2 | Un utilisateur a un seul rôle. |
| R3 | Un utilisateur non administrateur ne voit que son agence. Le filtrage se fait côté serveur. |
| R4 | Le stock ne peut jamais être négatif. |
| R5 | Toute variation de stock passe par un mouvement de stock, dans la même transaction. |
| R6 | Une vente validée diminue le stock. Une vente annulée restaure le stock. Une vente n'est jamais supprimée. |
| R7 | L'alerte de stock bas est calculée à la lecture. |
| R8 | Produits, agences et comptes sont désactivés, jamais supprimés. |
| R9 | Le prix de gros est inférieur ou égal au prix de détail. |
| R10 | Une remise ne dépasse pas le plafond et doit être approuvée (admin ou responsable d'agence). |
| R11 | Une vente à crédit exige un client. Le solde ne peut pas devenir négatif. |
| R12 | Une réservation dure 7 jours. Le stock réservé est bloqué, puis libéré à expiration. |
| R13 | Une réception de commande augmente le stock dans la même transaction. |
| R14 | Un transfert n'a d'effet sur le stock qu'à sa validation par l'agence destinataire. |
| R15 | Une seule clôture de caisse par agence et par jour. |
| R16 | Seul l'administrateur annule une vente, avec un motif obligatoire. |
| R17 | Annuler une vente à crédit annule la dette associée. |
| R18 | Un devis ne modifie jamais le stock. |
| R19 | Un bon de livraison par vente au maximum. |
| R20 | Un responsable est rattaché à une seule agence. |

---

## 18. Phases de développement (mise à jour)

**Phase 1 — Base**
- Connexion, rôles (4 rôles) et permissions
- Produits, catégories, stock et alertes de stock bas
- Mouvements de stock (entrées et sorties)
- Ventes au comptant (espèces)
- Annulation de vente (admin, motif obligatoire)
- Tableau de bord de base

**Phase 2 — Fonctionnalités métier**
- Clients, dettes et paiements
- Ventes à crédit et Mobile Money
- Remises avec approbation
- Reçus et factures PDF
- Devis
- Réservations (7 jours, libération)
- Fournisseurs, commandes et réceptions
- Pertes et retours
- Classement des meilleurs clients (score de fidélité)

**Phase 3 — Fonctionnalités avancées**
- Mode hors ligne complet
- Multi-agences et transferts de stock (validation à réception)
- Comparaison inter-agences et suggestions
- Livraisons à domicile
- Caisse journalière et rapports avancés

*Note : l'affectation de devis, réservations et pertes/retours à la phase 2 est une proposition. À confirmer avec le client.*

---

## 19. Points restants à valider

- Valeur du plafond de remise (proposition : 10 %)
- Traitement des paiements déjà reçus lors de l'annulation d'une vente à crédit (remboursement, ou impossibilité d'annuler)
- Valeur neutre de la composante fiabilité pour les clients sans crédit (proposition : 50)
- Le magasinier peut-il aussi créer les bons de commande fournisseurs, ou seulement les réceptionner ?
