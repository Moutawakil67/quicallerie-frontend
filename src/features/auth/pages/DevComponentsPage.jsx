import { useState } from 'react';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { Badge } from '../../../components/ui/Badge';
import { Alert } from '../../../components/ui/Alert';
import { Spinner } from '../../../components/ui/Spinner';
import { EmptyState } from '../../../components/ui/EmptyState';
import { Modal } from '../../../components/ui/Modal';
import { MoneyText } from '../../../components/shared/MoneyText';
import { StockBadge } from '../../../components/shared/StockBadge';
import { StatusBadge } from '../../../components/shared/StatusBadge';
import { OfflineIndicator } from '../../../components/shared/OfflineIndicator';

export function DevComponentsPage() {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-brand-primary">
          Kit UI — Quincaillerie Pro
        </h1>
        <p className="text-sm text-slate-600">
          Vérification des tokens, contrastes et cibles tactiles (44–52 px).
        </p>
      </div>

      <section className="rounded-xl border-[1.5px] border-slate-300 bg-white p-4 space-y-3">
        <h2 className="text-base font-bold">Boutons</h2>
        <div className="flex flex-wrap gap-3">
          <Button variant="cta">Encaisser (CTA 52px)</Button>
          <Button variant="primary">Principal</Button>
          <Button variant="secondary">Secondaire</Button>
          <Button variant="danger">Annuler vente</Button>
          <Button variant="primary" loading>Chargement</Button>
          <Button variant="primary" disabled>Désactivé</Button>
        </div>
      </section>

      <section className="rounded-xl border-[1.5px] border-slate-300 bg-white p-4 space-y-3">
        <h2 className="text-base font-bold">Champs</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Nom du produit" placeholder="Ex: Ciment Bouclier" required />
          <Input
            label="Prix de gros"
            type="number"
            defaultValue="5000"
            error="Le prix de gros doit être ≤ au prix de détail (R9)."
          />
          <Select label="Catégorie">
            <option>Ciments & Liants</option>
            <option>Fers & Métaux</option>
          </Select>
        </div>
      </section>

      <section className="rounded-xl border-[1.5px] border-slate-300 bg-white p-4 space-y-3">
        <h2 className="text-base font-bold">Badges, montants & alertes</h2>
        <div className="flex flex-wrap items-center gap-3">
          <MoneyText amount={1250000} />
          <MoneyText amount={45000} danger />
          <StockBadge quantity={120} minimum={40} unite="sac" />
          <StockBadge quantity={12} minimum={30} unite="barre" />
          <StockBadge quantity={0} minimum={15} unite="tube" />
          <StatusBadge status="validee" />
          <StatusBadge status="annulee" />
          <Badge tone="info">En transit</Badge>
          <OfflineIndicator />
        </div>
        <Alert type="success" title="Opération réussie">Vente enregistrée.</Alert>
        <Alert type="error" title="Erreur">Stock insuffisant.</Alert>
      </section>

      <section className="rounded-xl border-[1.5px] border-slate-300 bg-white p-4 space-y-4">
        <Button variant="secondary" onClick={() => setModalOpen(true)}>
          Ouvrir Modal de confirmation
        </Button>
        <Spinner />
        <EmptyState description="Exemple d'état vide." />
      </section>

      <Modal
        open={modalOpen}
        title="Confirmation requise"
        onClose={() => setModalOpen(false)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Annuler</Button>
            <Button variant="danger" onClick={() => setModalOpen(false)}>Confirmer</Button>
          </>
        }
      >
        <p className="text-sm text-slate-700">Voulez-vous confirmer cette action ?</p>
      </Modal>
    </div>
  );
}
