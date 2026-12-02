# Mini-guide d'utilisation — Quincaillerie Pro Bénin

## 1. Démarrage rapide

### Backend (Docker ou local)
```bash
cd back/Quicallerie-backend-
docker compose up -d --build
# ou en local :
php artisan migrate --seed
php artisan serve --port=8000
```

### Frontend (Vite)
```bash
cd front
npm install
npm run dev
```
L'application est accessible sur `http://localhost:5173` (connectée à `VITE_API_URL=http://127.0.0.1:8000` avec `VITE_USE_MOCK=false`).

---

## 2. Comptes de démonstration (seeders)

| Rôle | Email | Mot de passe | Périmètre |
|---|---|---|---|
| **ADMIN** | `admin@example.com` | `admin123` | Toutes les agences, annulation ventes, paramètres, utilisateurs |
| **RESPONSABLE** | `responsable@example.com` | `password123` | Son agence, remises (≤ 8 %), libération réservations, validation transferts |
| **CAISSIER** | `caissier@example.com` | `password123` | Son agence, caisse/ventes, clients, dettes, devis, réservations, clôture |
| **MAGASINIER** | `magasinier@example.com` | `password123` | Son agence, produits, stock/mouvements, commandes/réceptions, transferts |

---

## 3. Parcours métier principaux

1. **Catalogue & Stock** : Créer des produits (`prix_gros ≤ prix_detail`), enregistrer entrées/sorties (`POST /api/stock/mouvements`) et suivre les alertes (`GET /api/stock/alertes`).
2. **Vente & Remise** :
   - Demander une remise (`POST /api/remises`) → approuver par Responsable/Admin → utiliser `remise_id` à la vente.
   - Enregistrer la vente (`POST /api/ventes` en `ESPECES`, `MOBILE_MONEY` ou `CREDIT` avec client obligatoire).
   - Télécharger le reçu/facture PDF (`GET /api/documents/recu/{id}`).
3. **Crédit & Fidélité** : Encaisser un paiement (`POST /api/ventes/{id}/paiements`), consulter les dettes (`GET /api/clients/{id}/dettes`) et le Top 10 (`GET /api/clients/top10`).
4. **Devis & Réservations** : Créer un devis sans toucher au stock puis convertir (`POST /api/devis/{id}/convertir`). Créer une réservation (bloque le stock 7 jours) puis honorer ou libérer.
5. **Transferts, Livraisons & Clôture** :
   - Initier un transfert (`POST /api/transferts`) → valider par le responsable destinataire (`POST /api/transferts/{id}/valider`).
   - Créer un bon de livraison (`POST /api/livraisons`) et avancer `PREPARE → EN_ROUTE → LIVRE`.
   - Clôturer la caisse en fin de journée (`POST /api/clotures`, une seule par agence et par jour) et exporter le PDF (`GET /api/clotures/{id}/pdf`).
