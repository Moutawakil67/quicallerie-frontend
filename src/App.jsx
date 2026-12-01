import { Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './app/layouts/AppLayout';
import { RequireAuth } from './auth/RequireAuth';
import { RequirePermission } from './auth/RequirePermission';
import { useAuth } from './auth/useAuth';
import { getHomeRouteForRole } from './lib/permissions';

import { LoginPage } from './features/auth/pages/LoginPage';
import { ForbiddenPage } from './features/auth/pages/ForbiddenPage';
import { DevComponentsPage } from './features/auth/pages/DevComponentsPage';

import { DashboardDirectionPage } from './features/dashboard/pages/DashboardDirectionPage';
import { DashboardCaissierPage } from './features/dashboard/pages/DashboardCaissierPage';
import { DashboardMagasinierPage } from './features/dashboard/pages/DashboardMagasinierPage';

import { ProduitsListPage } from './features/produits/pages/ProduitsListPage';
import { ProduitFormPage } from './features/produits/pages/ProduitFormPage';
import { CategoriesPage } from './features/produits/pages/CategoriesPage';

import { MouvementsStockPage } from './features/stock/pages/MouvementsStockPage';
import { AlertesStockPage } from './features/stock/pages/AlertesStockPage';

import { CaissePage } from './features/ventes/pages/CaissePage';
import { VentesListPage } from './features/ventes/pages/VentesListPage';
import { VenteDetailPage } from './features/ventes/pages/VenteDetailPage';
import { RecuThermiquePage } from './features/ventes/pages/RecuThermiquePage';
import { FactureA4Page } from './features/ventes/pages/FactureA4Page';

import { RemisesPage } from './features/remises/pages/RemisesPage';

import { ClientsListPage } from './features/clients/pages/ClientsListPage';
import { ClientDetailPage } from './features/clients/pages/ClientDetailPage';
import { TopClientsPage } from './features/clients/pages/TopClientsPage';
import { ClientDettesPage } from './features/dettes/pages/ClientDettesPage';
import { PaiementDettePage } from './features/dettes/pages/PaiementDettePage';

import { DevisListPage } from './features/devis/pages/DevisListPage';
import { DevisEditorPage } from './features/devis/pages/DevisEditorPage';

import { ReservationsListPage } from './features/reservations/pages/ReservationsListPage';
import { ReservationCreatePage } from './features/reservations/pages/ReservationCreatePage';

import { FournisseursListPage } from './features/fournisseurs/pages/FournisseursListPage';
import { CommandesListPage } from './features/fournisseurs/pages/CommandesListPage';
import { CommandeFormPage } from './features/fournisseurs/pages/CommandeFormPage';
import { ReceptionCommandePage } from './features/fournisseurs/pages/ReceptionCommandePage';

import { PertesRetoursPage } from './features/pertes-retours/pages/PertesRetoursPage';

import { TransfertsListPage } from './features/transferts/pages/TransfertsListPage';
import { TransfertCreatePage } from './features/transferts/pages/TransfertCreatePage';
import { TransfertValidationPage } from './features/transferts/pages/TransfertValidationPage';

import { DepensesPage } from './features/caisse/pages/DepensesPage';
import { ClotureCaissePage } from './features/caisse/pages/ClotureCaissePage';
import { ClotureRapportPage } from './features/caisse/pages/ClotureRapportPage';

import { LivraisonsListPage } from './features/livraisons/pages/LivraisonsListPage';
import { LivraisonCreatePage } from './features/livraisons/pages/LivraisonCreatePage';

import { UtilisateursPage } from './features/admin/pages/UtilisateursPage';
import { AgencesPage } from './features/admin/pages/AgencesPage';
import { ParametresPage } from './features/admin/pages/ParametresPage';

function HomeRedirect() {
  const { user, isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Navigate to={getHomeRouteForRole(user?.role)} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={<HomeRedirect />} />

      <Route
        element={
          <RequireAuth>
            <AppLayout />
          </RequireAuth>
        }
      >
        <Route path="/acces-refuse" element={<ForbiddenPage />} />
        <Route path="/dev/composants" element={<DevComponentsPage />} />

        <Route
          path="/dashboard"
          element={
            <RequirePermission permission="dashboard.direction">
              <DashboardDirectionPage />
            </RequirePermission>
          }
        />
        <Route
          path="/dashboard/caissier"
          element={
            <RequirePermission permission="dashboard.caissier">
              <DashboardCaissierPage />
            </RequirePermission>
          }
        />
        <Route
          path="/dashboard/magasinier"
          element={
            <RequirePermission permission="dashboard.magasinier">
              <DashboardMagasinierPage />
            </RequirePermission>
          }
        />

        <Route
          path="/produits"
          element={
            <RequirePermission permission="produits.lire">
              <ProduitsListPage />
            </RequirePermission>
          }
        />
        <Route
          path="/produits/nouveau"
          element={
            <RequirePermission permission="produits.editer">
              <ProduitFormPage />
            </RequirePermission>
          }
        />
        <Route
          path="/produits/:id/modifier"
          element={
            <RequirePermission permission="produits.editer">
              <ProduitFormPage />
            </RequirePermission>
          }
        />
        <Route
          path="/categories"
          element={
            <RequirePermission permission="categories.gerer">
              <CategoriesPage />
            </RequirePermission>
          }
        />

        <Route
          path="/stock/mouvements"
          element={
            <RequirePermission permission="stock.mouvement">
              <MouvementsStockPage />
            </RequirePermission>
          }
        />
        <Route
          path="/stock/alertes"
          element={
            <RequirePermission permission="stock.lire">
              <AlertesStockPage />
            </RequirePermission>
          }
        />

        <Route
          path="/caisse"
          element={
            <RequirePermission permission="ventes.creer">
              <CaissePage />
            </RequirePermission>
          }
        />
        <Route
          path="/ventes"
          element={
            <RequirePermission permission="ventes.lire">
              <VentesListPage />
            </RequirePermission>
          }
        />
        <Route
          path="/ventes/:id"
          element={
            <RequirePermission permission="ventes.lire">
              <VenteDetailPage />
            </RequirePermission>
          }
        />
        <Route
          path="/ventes/:id/recu"
          element={
            <RequirePermission permission="ventes.lire">
              <RecuThermiquePage />
            </RequirePermission>
          }
        />
        <Route
          path="/ventes/:id/facture"
          element={
            <RequirePermission permission="ventes.lire">
              <FactureA4Page />
            </RequirePermission>
          }
        />

        <Route
          path="/remises"
          element={
            <RequirePermission permission="remises.approuver">
              <RemisesPage />
            </RequirePermission>
          }
        />

        <Route
          path="/clients"
          element={
            <RequirePermission permission="clients.lire">
              <ClientsListPage />
            </RequirePermission>
          }
        />
        <Route
          path="/clients/top"
          element={
            <RequirePermission permission="clients.top10">
              <TopClientsPage />
            </RequirePermission>
          }
        />
        <Route
          path="/clients/:id"
          element={
            <RequirePermission permission="clients.lire">
              <ClientDetailPage />
            </RequirePermission>
          }
        />
        <Route
          path="/clients/:id/dettes"
          element={
            <RequirePermission permission="clients.lire">
              <ClientDettesPage />
            </RequirePermission>
          }
        />
        <Route
          path="/dettes/:venteId/paiement"
          element={
            <RequirePermission permission="dettes.gerer">
              <PaiementDettePage />
            </RequirePermission>
          }
        />

        <Route
          path="/devis"
          element={
            <RequirePermission permission="devis.gerer">
              <DevisListPage />
            </RequirePermission>
          }
        />
        <Route
          path="/devis/nouveau"
          element={
            <RequirePermission permission="devis.gerer">
              <DevisEditorPage />
            </RequirePermission>
          }
        />

        <Route
          path="/reservations"
          element={
            <RequirePermission permission="reservations.gerer">
              <ReservationsListPage />
            </RequirePermission>
          }
        />
        <Route
          path="/reservations/nouvelle"
          element={
            <RequirePermission permission="reservations.gerer">
              <ReservationCreatePage />
            </RequirePermission>
          }
        />

        <Route
          path="/fournisseurs"
          element={
            <RequirePermission permission="fournisseurs.gerer">
              <FournisseursListPage />
            </RequirePermission>
          }
        />
        <Route
          path="/fournisseurs/commandes"
          element={
            <RequirePermission permission="fournisseurs.gerer">
              <CommandesListPage />
            </RequirePermission>
          }
        />
        <Route
          path="/fournisseurs/commandes/nouvelle"
          element={
            <RequirePermission permission="fournisseurs.gerer">
              <CommandeFormPage />
            </RequirePermission>
          }
        />
        <Route
          path="/fournisseurs/commandes/:id/reception"
          element={
            <RequirePermission permission="fournisseurs.gerer">
              <ReceptionCommandePage />
            </RequirePermission>
          }
        />

        <Route
          path="/pertes-retours"
          element={
            <RequirePermission permission="pertes.gerer">
              <PertesRetoursPage />
            </RequirePermission>
          }
        />

        <Route
          path="/transferts"
          element={
            <RequirePermission permission="transferts.lire">
              <TransfertsListPage />
            </RequirePermission>
          }
        />
        <Route
          path="/transferts/nouveau"
          element={
            <RequirePermission permission="transferts.creer">
              <TransfertCreatePage />
            </RequirePermission>
          }
        />
        <Route
          path="/transferts/:id/valider"
          element={
            <RequirePermission permission="transferts.valider">
              <TransfertValidationPage />
            </RequirePermission>
          }
        />

        <Route
          path="/caisse/depenses"
          element={
            <RequirePermission permission="caisse.depenses">
              <DepensesPage />
            </RequirePermission>
          }
        />
        <Route
          path="/caisse/cloture"
          element={
            <RequirePermission permission="caisse.cloture">
              <ClotureCaissePage />
            </RequirePermission>
          }
        />
        <Route
          path="/caisse/cloture/:id"
          element={
            <RequirePermission permission="caisse.cloture">
              <ClotureRapportPage />
            </RequirePermission>
          }
        />

        <Route
          path="/livraisons"
          element={
            <RequirePermission permission="livraisons.gerer">
              <LivraisonsListPage />
            </RequirePermission>
          }
        />
        <Route
          path="/livraisons/nouvelle"
          element={
            <RequirePermission permission="livraisons.gerer">
              <LivraisonCreatePage />
            </RequirePermission>
          }
        />

        <Route
          path="/utilisateurs"
          element={
            <RequirePermission permission="utilisateurs.gerer">
              <UtilisateursPage />
            </RequirePermission>
          }
        />
        <Route
          path="/admin/agences"
          element={
            <RequirePermission permission="agences.gerer">
              <AgencesPage />
            </RequirePermission>
          }
        />
        <Route
          path="/admin/parametres"
          element={
            <RequirePermission permission="parametres.gerer">
              <ParametresPage />
            </RequirePermission>
          }
        />
      </Route>

      <Route path="*" element={<HomeRedirect />} />
    </Routes>
  );
}
