---
name: Quincaillerie Pro Benin
colors:
  surface: '#f8f9ff'
  surface-dim: '#cbdbf5'
  surface-bright: '#f8f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#eff4ff'
  surface-container: '#e5eeff'
  surface-container-high: '#dce9ff'
  surface-container-highest: '#d3e4fe'
  on-surface: '#0b1c30'
  on-surface-variant: '#45464d'
  inverse-surface: '#213145'
  inverse-on-surface: '#eaf1ff'
  outline: '#76777d'
  outline-variant: '#c6c6cd'
  surface-tint: '#565e74'
  primary: '#000000'
  on-primary: '#ffffff'
  primary-container: '#131b2e'
  on-primary-container: '#7c839b'
  inverse-primary: '#bec6e0'
  secondary: '#a73a00'
  on-secondary: '#ffffff'
  secondary-container: '#fd651e'
  on-secondary-container: '#571a00'
  tertiary: '#000000'
  on-tertiary: '#ffffff'
  tertiary-container: '#00174b'
  on-tertiary-container: '#497cff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dae2fd'
  primary-fixed-dim: '#bec6e0'
  on-primary-fixed: '#131b2e'
  on-primary-fixed-variant: '#3f465c'
  secondary-fixed: '#ffdbce'
  secondary-fixed-dim: '#ffb599'
  on-secondary-fixed: '#370e00'
  on-secondary-fixed-variant: '#7f2b00'
  tertiary-fixed: '#dbe1ff'
  tertiary-fixed-dim: '#b4c5ff'
  on-tertiary-fixed: '#00174b'
  on-tertiary-fixed-variant: '#003ea8'
  background: '#f8f9ff'
  on-background: '#0b1c30'
  surface-variant: '#d3e4fe'
typography:
  headline-xl:
    fontFamily: Inter
    fontSize: 36px
    fontWeight: '800'
    lineHeight: 44px
  headline-xl-mobile:
    fontFamily: Inter
    fontSize: 28px
    fontWeight: '800'
    lineHeight: 36px
  headline-lg:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
  headline-md:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '700'
    lineHeight: 28px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '500'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
  body-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
  amount-display:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '800'
    lineHeight: 38px
  amount-card:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '700'
    lineHeight: 24px
  label-md:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '700'
    lineHeight: 18px
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '700'
    lineHeight: 14px
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  gutter: 1rem
  gutter-mobile: 0.75rem
  margin: 1.5rem
  margin-mobile: 1rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 0.75rem
  space-lg: 1rem
  space-xl: 1.5rem
---

## Brand & Style

Ce système de design répond aux exigences des points de vente, dépôts de matériaux et quincailleries au Bénin (Cotonou, Calavi, Parakou, etc.). L'environnement d'usage impose une résilience visuelle extrême : utilisation sur smartphone à une main, reflets intenses du soleil en extérieur ou sous hangars de stockage semi-ouverts, manipulations rapides lors des flux de caisse, et connectivité intermittente.

L'identité combine **l'esprit industriel et chantier** (robustesse, rigueur, outillage lourd) avec une **efficacité fonctionnelle d'inspiration néo-brutaliste adoucie**. Aucun artifice graphique superflu, pas d'effets de flou ou de transparences complexes : chaque composant privilégie une lisibilité immédiate, une délimitation franche des zones interactives et une hiérarchie sans équivoque.

## Colors

La palette garantit un niveau de contraste accessible WCAG AAA pour l'affichage en plein soleil.

* **Primaire (`#0F172A`)** : Bleu ardoise profond, quasi-noir industriel. Utilisé pour les textes dominants, les conteneurs d'en-tête de caisse et les bordures structurelles majeures.
* **Secondaire / Accent chantier (`#EA580C`)** : Orange sécurité/engins de chantier à haute visibilité. Réservé aux actions motrices clés : boutons de validation de panier, encaissement, impression de facturette.
* **Tertiaire (`#2563EB`)** : Bleu cobalt franc. Dédié aux actions de gestion secondaires, filtres de catégories (ciment, fer, plomberie) et liens fonctionnels.
* **Surfaces neutres (`#FFFFFF`, `#F8FAFC`, `#F1F5F9`)** : Blanc pur et gris fers très clairs limitant l'échauffement visuel sous lumière naturelle crue.
* **Sémantique opérationnelle** :
  * Ruptures de stock et dettes clients : Rouge alerte franc (`#DC2626` / bordure `#991B1B`).
  * Stocks conformes et paiements soldés : Vert atelier dense (`#15803D` / fond `#DCFCE7`).
  * Avertissements stock bas : Ambre chaud (`#D97706`).

## Typography

Le système repose exclusivement sur **Inter** avec activation systématique de la variante `tnum` (chiffres tabulaires) pour tous les montants et quantités de stock afin d'éviter tout sautillement de lecture.

* **Montants en FCFA** :
  * Utiliser `amount-display` ou `amount-card`.
  * Toujours afficher le séparateur de milliers avec une espace insécable (ex. : `1 250 000 FCFA`).
  * L'unité `FCFA` est systématiquement en graisse 700 ou 800 pour ne faire aucun doute lors de la transaction.
* **Graisses affirmées** :
  * Éviter le Regular (400) en plein soleil. Le standard de base pour le corps de texte est Medium (500) et SemiBold (600).

## Layout & Spacing

Le gabarit suit une architecture **mobile-first** stricte à colonne unique sur smartphone, évoluant vers un panneau double (catalogue articles à gauche, ticket de caisse actif ancré à droite) à partir de 1024px.

* **Écrans mobiles (&lt; 768px)** : Marge externe fixée à `margin-mobile` (16px). Grille fluide avec gouttière de 12px. Les boutons critiques d'encaissement restent collés en bas d'écran (*bottom action bar*) au-dessus de la zone de navigation.
* **Tablettes et caisses fixes (&gt;= 768px)** : Marges de 24px. Grille 12 colonnes.
* **Rythme vertical** : Espacements réguliers calés sur un pas de 4px/8px pour garantir que les listes d'articles restent compactes mais isolées.

## Elevation & Depth

La lisibilité en fort ensoleillement rend les ombres diffuses inopérantes. Ce système abandonne les ombres floues au profit de **bordures structurelles franches** et d'un contraste de surface net :

* **Bordures d'appui** : Toutes les cartes et conteneurs ont une bordure solide de 1.5px (`#CBD5E1` par défaut, `#0F172A` sur les éléments focalisés ou sélectionnés).
* **Ombres tactiles (Micro-drop)** : Une ombre d'ancrage découpée, très peu diffusée : `0 2px 0 0 #0F172A` sur les cartes interactives et boutons clés, créant un retour physique sans masquer les détails.
* **Niveaux de surface** :
  * Fond général : `#F8FAFC`.
  * Carte article / solde : `#FFFFFF`.
  * Panneau récapitulatif caisse : `#F1F5F9` ou `#0F172A` (inversé pour séparer visuellement la zone de paiement).

## Shapes

Le niveau d'arrondi sélectionné est **Soft (`1`)**.

* Boutons et cartes : angles de `0.25rem` (4px) pour préserver la compacité et le caractère outillage/quincaillerie.
* Pastilles d'état réseau et badges de stock : forme pilule pleine (`9999px`) pour contraster immédiatement avec les blocs rectangulaires des articles et bordures de champs.

## Components

### 1. Indicateur Réseau 'En ligne / Hors ligne'
* Toujours visible dans la barre supérieure (hauteur 36px minimum).
* **En ligne** : Pastille circulaire verte `#16A34A` pulsante, texte `#0F172A` « En ligne », fond `#DCFCE7`.
* **Hors ligne** : Pastille orange chantier `#EA580C`, texte gras « Mode Hors-ligne (Ventes enregistrées localement) », fond `#FFEDD5` avec bordure `#EA580C`.

### 2. Boutons d'Action & Caisse
* **Hauteur minimale** : 48px pour les commandes courantes, **52px pour le CTA principal de validation de vente**.
* **Bouton Encaisser** : Fond `#EA580C`, texte `#FFFFFF`, graisse 800, bordure 2px `#9A3412`. Ombre 2px offset.
* **Boutons numériques / Clavier caisse rapide** : Pavé de touches tactiles 54x54px minimum, texte 20px en chiffre tabulaire.

### 3. Cartes Articles & Gestion de Stock
* Format condensé avec séparation visuelle claire : Désignation produit (ex: *Fer à béton 12mm*), catégorie, prix unitaire en gros caractère tabulaire, et pastille de stock.
* **Badges de stock** :
  * En stock : Fond `#DCFCE7`, texte `#15803D` (ex: `+250 barres`).
  * Rupture : Fond `#FEE2E2`, texte `#B91C1C`, icône d'interdiction (ex: `0 sac dispo`).
  * Commande en attente : Fond `#FEF3C7`, texte `#92400E`.

### 4. Cartes de Dettes & Crédit Client (Carnet)
* Conteneur blanc avec liseré gauche rouge vif `#DC2626` de 4px de large.
* Mention « Reste dû : » suivie du montant affiché en typographie `amount-card` de couleur `#DC2626`.
* Date de dernière échéance et bouton d'action tactile immédiate « Relancer (WhatsApp / SMS) » ou « Encaisser acompte ».

### 5. Champs de Saisie (Inputs)
* Hauteur 48px minimum, police 16px (pour éviter le zoom automatique sur iOS).
* Bordure `#94A3B8` de 2px, passant à `#0F172A` au focus avec fond blanc pur contrasté.
* Précision de l'unité intégrée à droite (ex: `kg`, `sacs`, `rouleaux`, `FCFA`) en gris foncé lisible `#334155`.