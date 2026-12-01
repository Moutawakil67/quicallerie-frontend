# Structure du frontend React + Tailwind — Quincaillerie

Cette structure suit les modules du cahier des charges v3. Chaque dossier `features/` correspond à un domaine métier, ce qui permet de livrer et de montrer un module à la fois.

## Arborescence

```
quincaillerie-front/
├── public/
├── src/
│   ├── main.jsx                  # point d'entrée
│   ├── App.jsx                   # déclaration des routes
│   ├── index.css                 # @tailwind base/components/utilities + variables couleurs
│   │
│   ├── app/
│   │   ├── providers.jsx         # QueryClient, AuthProvider, Toaster
│   │   └── layouts/
│   │       ├── AppLayout.jsx     # sidebar + header (agence, indicateur hors ligne)
│   │       └── AuthLayout.jsx    # page de connexion
│   │
│   ├── auth/
│   │   ├── AuthContext.jsx       # utilisateur, rôle, agence, login/logout
│   │   ├── useAuth.js
│   │   ├── RequireAuth.jsx       # redirige vers /login
│   │   └── RequirePermission.jsx # affiche « Accès refusé » si permission absente
│   │
│   ├── config/
│   │   ├── nav.js                # menu par rôle (Admin, Responsable, Caissier, Magasinier)
│   │   └── constants.js          # modes de paiement, statuts, types de client
│   │
│   ├── lib/
│   │   ├── api/
│   │   │   ├── client.js         # instance HTTP, baseURL, token, intercepteurs 401/403
│   │   │   └── errors.js         # normalisation des erreurs Laravel (422 → champs)
│   │   ├── permissions.js        # can('ventes.creer') : miroir des codes backend
│   │   ├── format.js             # formatFCFA(85000), formatDate (JJ/MM/AAAA)
│   │   └── score.js              # affichage des composantes du score fidélité
│   │
│   ├── features/                 # un dossier par module métier
│   │   ├── auth/
│   │   │   ├── pages/LoginPage.jsx
│   │   │   └── api.js
│   │   ├── dashboard/            # P1
│   │   │   ├── pages/DashboardPage.jsx
│   │   │   ├── components/       # KpiCard, TopClientsList, StockBasWidget
│   │   │   └── api.js
│   │   ├── produits/             # P1
│   │   │   ├── pages/            # ProduitsListPage, ProduitFormPage
│   │   │   ├── components/       # ProduitTable, ProduitForm
│   │   │   ├── schemas.js        # validation (prix gros ≤ prix détail)
│   │   │   ├── hooks/useProduits.js
│   │   │   └── api.js
│   │   ├── stock/                # P1 : mouvements, alertes
│   │   ├── ventes/               # P1 : caisse, liste, détail, annulation
│   │   │   ├── pages/            # CaissePage, VentesListPage, VenteDetailPage
│   │   │   ├── components/       # Panier, LignePanier, ChoixPaiement, RemiseField
│   │   │   ├── hooks/usePanier.js
│   │   │   └── api.js
│   │   ├── clients/              # P2 : fiche, historique, classement
│   │   ├── dettes/               # P2 : compte débiteur, enregistrement paiement
│   │   ├── remises/              # P2 : file d'approbation
│   │   ├── devis/                # P2
│   │   ├── reservations/         # P2
│   │   ├── fournisseurs/         # P2 : fiches, commandes, réception
│   │   ├── pertes-retours/       # P2
│   │   ├── transferts/           # P3
│   │   ├── caisse/               # P3 : clôture, dépenses
│   │   ├── livraisons/           # P3
│   │   └── admin/                # Admin : utilisateurs, agences, catégories, paramètres
│   │       ├── pages/
│   │       └── api.js
│   │
│   ├── components/
│   │   ├── ui/                   # primitives réutilisables
│   │   │   ├── Button.jsx
│   │   │   ├── Input.jsx
│   │   │   ├── Select.jsx
│   │   │   ├── Modal.jsx
│   │   │   ├── Table.jsx
│   │   │   ├── Badge.jsx
│   │   │   ├── Alert.jsx
│   │   │   ├── Spinner.jsx
│   │   │   └── EmptyState.jsx
│   │   └── shared/               # composants métier transverses
│   │       ├── MoneyText.jsx     # montants en FCFA, rouge si reste dû
│   │       ├── StatusBadge.jsx   # statuts vente, commande, transfert
│   │       ├── StockBadge.jsx    # vert / orange / rouge selon stock minimum
│   │       ├── AgencySwitcher.jsx
│   │       ├── OfflineIndicator.jsx
│   │       └── DataState.jsx     # gère loading / error / empty en un seul composant
│   │
│   └── hooks/                    # hooks partagés (useDebounce, usePagination…)
│
├── tailwind.config.js            # couleurs de marque, rouge réservé aux alertes
├── vite.config.js
└── package.json
```

## Règles de structure

- **Une feature = un dossier autonome** (pages, composants, hooks, api). Un module peut être livré et démontré sans toucher aux autres.
- **`components/ui` ne connaît pas le métier.** `components/shared` peut connaître le métier (FCFA, statuts, stock).
- **Les appels API passent uniquement par `features/*/api.js` et `lib/api/client.js`.** Aucun `fetch` ou `axios` dans les pages.
- **Les permissions sont vérifiées deux fois** : `RequirePermission` et `can()` côté front pour masquer l'interface, et les policies Laravel côté serveur. Le serveur reste la référence (R3).
- **Tailwind :** les couleurs et polices vont dans `tailwind.config.js`. Pour un style répété, on crée un composant plutôt qu'un `@apply` dans le CSS.
- **Mode hors ligne (P3) :** ajouter plus tard un dossier `lib/offline/` (file de synchronisation, stockage local). Ne pas le créer maintenant.

## Ordre de création conseillé

1. `lib/api/client.js`, `auth/`, `RequireAuth`, `LoginPage`, `AppLayout` : une connexion qui fonctionne.
2. `components/ui/` : seulement les composants utilisés par le premier module.
3. `features/produits/` puis `stock/` : premier livrable visible.
4. `features/ventes/` : caisse en espèces.
5. `features/dashboard/` : indicateurs de base.

Le reste s'ajoute module par module, selon les phases du cahier des charges.
