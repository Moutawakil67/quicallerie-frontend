import { useNavigate } from 'react-router-dom';
import { ShieldOff, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../../auth/useAuth';
import { getHomeRouteForRole } from '../../../lib/permissions';
import { ROLE_LABELS } from '../../../config/constants';
import { Button } from '../../../components/ui/Button';

export function ForbiddenPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-md py-10">
      <div className="rounded-xl border-[1.5px] border-btp-danger bg-white p-6 text-center shadow-card space-y-4">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-btp-danger-light text-btp-danger">
          <ShieldOff className="h-7 w-7" />
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-btp-danger">
            Erreur 403 • Accès refusé (R2 / R3)
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-brand-primary">
            Permission insuffisante
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Votre rôle actuel (
            <strong>{ROLE_LABELS[user?.role] || user?.role}</strong>) ne permet
            pas d&apos;accéder à cet écran.
          </p>
        </div>
        <Button
          variant="primary"
          onClick={() => navigate(getHomeRouteForRole(user?.role))}
          className="w-full"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Retour à mon tableau de bord</span>
        </Button>
      </div>
    </div>
  );
}
