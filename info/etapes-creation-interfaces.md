# Étapes de création des interfaces — Quincaillerie Pro Bénin

**Sources :** `cahier-des-charges-quincaillerie-v3.md`, `mcd-quincaillerie-stitch.md`, `mapping_interfaces_quincaillerie_v3.md`, `DESIGN.md`, `structure-frontend-react-tailwind.md`

**Principe :** construire par tranches verticales. Chaque écran livré doit être démontrable (navigateur ou Postman), et chaque phase doit donner une version utilisable.

---

## 0. Points à trancher avant de commencer

Ces incohérences entre les documents doivent être réglées. Sinon, l'implémentation et la validation client seront bloquées.

| # | Sujet | Constat | Action proposée |
|---|---|---|---|
| 1 | **Couleurs** | Le front matter de `DESIGN.md` contient des couleurs générées (primaire `#000000`, secondaire `#a73a00`). Le corps du document définit `#0F172A` et l'orange `#EA580C`. | Retenir les valeurs du corps (intention de design) et régénérer `tokens.json` et `tailwind.config.js` à partir de ces valeurs. |
| 2 | **Contraste de l'accent** | `DESIGN.md` annonce un contraste « WCAG AAA ». Le texte blanc sur `#EA580C` donne environ **3,6:1**, ce qui échoue le seuil AA pour le texte normal (4,5:1). | Garder l'orange pour les boutons de grande taille et en gras (seuil 3:1). Vérifier les autres usages, ou foncer légèrement la teinte. Corriger l'affirmation AAA. |
| 3 | **Plafonds de remise** | Le mapping (écran 35) fixe 3 %, 8 % et 12 % selon le rôle. Le cahier v3 ne contient qu'un plafond unique, proposé à 10 %. | Mettre à jour le cahier v3 avec les plafonds par rôle, puis valider. |
| 4 | **Stack technique** | Le mapping cite Next.js, Flutter et l'agent Antigravity. La structure retenue est React + Vite + Tailwind. | Confirmer la stack. Si React + Vite est retenu, le mapping doit être adapté. |
| 5 | **Identifiants d'écrans** | `SCREEN_48` est utilisé deux fois : écran 7 (alertes dépôts) et écran 13 (fiche client). L'écran 7 est mal libellé (« Fiche Client (section alertes stock) »). | Corriger le mapping. Donner un identifiant unique à chaque écran. |
| 6 | **Gestion des utilisateurs** | L'écran 32 est classé en phase 3 dans le mapping. Le cahier v3 le place en phase 1 (« gestion des rôles »). | Le placer en phase 1. Sans lui, les rôles ne peuvent pas être testés autrement que par seed. |

**Points fiscaux à valider :** le mapping (documents §15) mentionne IFU, RCCM, TVA 18 % sur groupe B, QR code e-MECeF et signature cryptographique. Ces exigences ne figurent pas dans le cahier v3. Il faut les intégrer au cahier, avec l'avis d'un comptable ou d'un conseiller fiscal, avant de développer les documents PDF (phase 2).

---

## Étape 1 — Figer les design tokens (1 à 2 h)

1. Corriger les couleurs de `DESIGN.md` (point 1 ci-dessus).
2. Régénérer `tokens.json` (format W3C/DTCG) et `tailwind.config.js` à partir du document corrigé.
3. Vérifier le contraste de chaque paire texte/fond utilisée (outil de contraste, ou extension navigateur).
4. Tester les tokens sur une page de démonstration : bouton CTA, carte article, carte dette, pastilles de stock.

**C'est fini quand :** une page de test affiche les composants avec les bonnes couleurs, et chaque paire texte/fond passe le seuil retenu.

**Référence :** `DESIGN.md`, section « Colors » et « Elevation & Depth » (bordures 1,5 px, ombre tactile `0 2px 0 0`, pas de flou).

---

## Étape 2 — Mettre en place le projet (½ journée)

1. Créer le projet Vite + React + Tailwind avec la structure de `structure-frontend-react-tailwind.md`.
2. Installer Inter et activer `font-variant-numeric: tabular-nums` sur les montants et quantités.
3. Créer `lib/api/client.js` (baseURL, token, gestion 401/403) et `lib/format.js` (`formatFCFA` avec espace insécable, `formatDate` JJ/MM/AAAA).

**C'est fini quand :** `npm run dev` affiche une page vide avec la police et les couleurs, et `formatFCFA(1250000)` retourne `1 250 000 FCFA`.

---

## Étape 3 — Composants de base (1 journée)

Créer uniquement les composants utilisés par les écrans de la phase 1 :

- `ui/` : Button (48 px, CTA 52 px), Input (48 px, police 16 px), Select, Modal, Table, Badge, Alert, Spinner, EmptyState
- `shared/` : MoneyText (rouge si reste dû), StockBadge (vert, orange, rouge), StatusBadge, OfflineIndicator, DataState (chargement, vide, erreur)

Créer une page `/dev/composants` (hors production) pour montrer tous les états de chaque composant.

**C'est fini quand :** chaque composant est visible sur `/dev/composants` dans ses états : par défaut, focus, désactivé, chargement, erreur.

---

## Étape 4 — Accès, shell et navigation (1 journée)

| Écran | Nom | Shell | Rôles |
|---|---|---|---|
| 1 | Connexion | mobile_blank | Tous |
| 36 | Accès refusé (403) | mobile_stack | Tous |

Mettre en place :
- `AppLayout` avec barre supérieure (indicateur réseau 36 px minimum), navigation par rôle (`config/nav.js`) et bouton de changement d'agence
- `RequireAuth` et `RequirePermission`
- Navigation mobile en bas d'écran

**États à gérer :** Idle, Loading (connexion), Error (identifiants incorrects, erreur réseau), Unauthorized (compte désactivé, 401), Forbidden (403 : écran 36).

**C'est fini quand :** un utilisateur Caissier peut se connecter, voit son menu (sans la gestion des utilisateurs), et une URL interdite affiche l'écran 36. Un compte désactivé est refusé.

---

## Étape 5 — Phase 1 : socle opérationnel

Ordre recommandé, en tranches verticales. Chaque tranche est testable de bout en bout.

### 5.1 Catalogue et produits (écrans 4, 5, 34)
- **Écran 4 :** liste des produits, recherche, filtre par catégorie, prix détail et gros, pastille de stock bas
- **Écran 5 :** formulaire produit, avec validation bloquante **prix gros ≤ prix détail** (R9)
- **Écran 34 :** gestion des catégories (Admin)

**États :** Empty (« Aucun produit »), Loading (skeleton), Error (avec bouton réessayer), Forbidden (formulaire réservé au Magasinier et à l'Admin)

**C'est fini quand :** un Magasinier crée un produit avec un prix gros supérieur au prix détail, et l'enregistrement est refusé avec un message sous le champ. Un Caissier voit la liste sans bouton de création.

### 5.2 Stock et mouvements (écrans 6, 7)
- **Écran 6 :** entrées et sorties avec motif (casse, vol, péremption, ajustement)
- **Écran 7 :** alertes de stock bas et de rupture, avec mention « disponible à [agence] » (R7)

**États :** Empty (aucune alerte, en vert), Error (quantité insuffisante : refus, R4)

**C'est fini quand :** une sortie supérieure au stock est refusée. Une sortie valide passe la quantité en dessous du minimum, et l'alerte apparaît sans rechargement.

### 5.3 Caisse et ventes (écrans 8, 9, 10)
- **Écran 8 :** panier, bascule détail/gros, paiement espèces (Mobile Money et crédit sont en phase 2), bouton Encaisser en 52 px orange
- **Écran 9 :** journal des ventes, filtres par statut et date
- **Écran 10 :** détail de vente, annulation (Admin uniquement, motif obligatoire, R16)

**États :** panier vide, Loading (validation), Error (stock insuffisant sur une ligne), Success (vente validée, lien vers le reçu), Forbidden (annulation réservée à l'Admin)

**C'est fini quand :** un Caissier encaisse une vente en espèces, le stock baisse, la vente apparaît dans le journal. L'Admin annule la vente avec un motif, le stock est restauré. Un Caissier ne voit pas le bouton d'annulation.

### 5.4 Tableaux de bord (écrans 2, 3a, 3b)
- **Écran 2 :** direction (toutes agences)
- **Écran 3a :** caissier (session de caisse, encaissements)
- **Écran 3b :** magasinier (stocks, alertes, transferts à préparer)

**États :** Loading (skeletons), Empty (« Aucune vente aujourd'hui »), Error

**C'est fini quand :** chaque rôle voit uniquement les indicateurs prévus dans la matrice du cahier v3. Un magasinier ne voit pas le CA.

### 5.5 Gestion des utilisateurs (écran 32)
Déplacé en phase 1 (point 6 ci-dessus). Création, modification, désactivation, attribution du rôle et de l'agence.

**C'est fini quand :** l'Admin crée un Caissier rattaché à une agence. Ce compte se connecte et ne voit que son agence.

### Jalon phase 1 (démonstration client)
Connexion par rôle, catalogue, mouvements de stock, vente espèces avec annulation, tableaux de bord. Tout ce parcours se fait depuis un téléphone.

---

## Étape 6 — Phase 2 : crédit, devis et approvisionnement

Ordre recommandé :

1. **Clients (écrans 12, 13)** : liste et fiche 360°. Détail du score de fidélité avec ses trois composantes.
2. **Crédit et dettes (écrans 14, 15)** : compte de dette avec reste dû en rouge, enregistrement de paiement (montant ≤ reste dû, R11).
3. **Mobile Money et crédit dans la caisse** : extension de l'écran 8 (référence de transaction, client obligatoire pour le crédit).
4. **Remises (écran 11)** : file d'approbation pour Responsable et Admin, selon les plafonds retenus au point 3.
5. **Top 10 (écran 16)** : filtre par agence ou national, score calculé à la lecture.
6. **Devis (écrans 17, 18)** : sans impact stock (R18), conversion en vente en un clic.
7. **Réservations (écrans 19, 20)** : blocage du stock 7 jours (R12), libération Admin ou Responsable.
8. **Fournisseurs (écrans 21, 22, 23, 24)** : répertoire, commandes, réception qui incrémente le stock (R13).
9. **Pertes et retours (écran 28)**.
10. **Documents PDF (reçu 80 mm, facture A4)** : après validation des exigences fiscales.

**États communs :** Empty, Loading, Error, Forbidden, et pour les documents : Generating (PDF en cours), Ready (téléchargement).

**C'est fini quand (exemples) :**
- Crédit : un paiement supérieur au reste dû est refusé. Un paiement valide met le reste dû à jour immédiatement.
- Réservation : le stock disponible baisse de la quantité réservée. À 7 jours, la réservation expire et le stock est libéré.
- Réception : une réception partielle passe la commande en « Partiellement livrée » et augmente le stock.

### Jalon phase 2
Un client débiteur est servi à crédit, paie partiellement, et son reste dû se met à jour. Un devis est transformé en vente.

---

## Étape 7 — Phase 3 : multi-agences, caisse et logistique

Ordre recommandé :

1. **Transferts (écrans 25, 26, 27)** : création par le Magasinier, validation par le Responsable destinataire. Le stock ne bouge qu'à la validation (R14).
2. **Dépenses et clôture (écrans 29, 30, 30b)** : clôture figée, une seule par agence et par jour (R15). L'écran 30b affiche le procès-verbal.
3. **Livraisons chantier (écrans 31a, 31b)** : statuts préparé, en route, livré. Un bon par vente (R19).
4. **Admin multi-agences (écrans 33a, 33b, 35)** : agences et paramètres.
5. **Mode hors ligne** : file de synchronisation, identifiants uniques par opération (`uuid`). Passer l'indicateur réseau à son mode complet (« Ventes enregistrées localement »).

**C'est fini quand (exemples) :**
- Transfert : le stock source ne baisse pas à la création, et seulement à la validation par le Responsable destinataire.
- Clôture : une seconde clôture le même jour est refusée. Une clôture validée ne peut plus être modifiée.
- Hors ligne : une vente faite sans réseau est enregistrée, puis apparaît une seule fois après retour du réseau.

### Jalon phase 3
Deux agences échangent du stock, un chantier est livré, et la caisse est clôturée. Le tout fonctionne sans réseau pendant la vente.

---

## Checklist de chaque écran avant livraison

- [ ] Identifiant Stitch (`SCREEN_xx`) noté dans le commit ou le ticket
- [ ] Shell correct (mobile_tab, mobile_stack ou mobile_blank)
- [ ] Permissions vérifiées côté front (`RequirePermission`) **et** côté Laravel (policies)
- [ ] États Empty, Loading, Error, Forbidden présents
- [ ] Montants en `formatFCFA`, dates en JJ/MM/AAAA, chiffres tabulaires
- [ ] Cibles tactiles de 44 px minimum, bouton d'action en bas sur mobile
- [ ] Testé sur un téléphone réel en lumière vive (contraste)
- [ ] Démontrable avec les données de seed

---

## Récapitulatif par phase

| Phase | Écrans | Jalon |
|---|---|---|
| 1 | 1, 2, 3a, 3b, 4, 5, 6, 7, 8, 9, 10, 32, 34, 36 | Vente espèces, stock, rôles |
| 2 | 11 à 24, 28, documents reçu et facture | Crédit, devis, réservations, fournisseurs |
| 3 | 25, 26, 27, 29, 30, 30b, 31a, 31b, 33a, 33b, 35 | Multi-agences, clôture, livraisons, hors ligne |

*Écrans à produire : 38 au total (36 écrans applicatifs et 2 documents officiels). Source : `mapping_interfaces_quincaillerie_v3.md`.*
