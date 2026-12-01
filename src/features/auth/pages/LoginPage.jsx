import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogIn, ShieldAlert } from 'lucide-react';
import { AuthLayout } from '../../../app/layouts/AuthLayout';
import { useAuth } from '../../../auth/useAuth';
import { getHomeRouteForRole } from '../../../lib/permissions';
import { normalizeError } from '../../../lib/api/errors';
import { Input } from '../../../components/ui/Input';
import { Button } from '../../../components/ui/Button';
import { Alert } from '../../../components/ui/Alert';

const DEMO_ACCOUNTS = [
  { label: 'Admin (Direction)', email: 'admin@quincaillerie.bj', pass: 'admin123' },
  { label: 'Responsable (Cadjèhoun)', email: 'responsable@quincaillerie.bj', pass: 'resp123' },
  { label: 'Caissier (Akpakpa)', email: 'caissier@quincaillerie.bj', pass: 'caisse123' },
  { label: 'Magasinier (Akpakpa)', email: 'magasinier@quincaillerie.bj', pass: 'stock123' },
  { label: 'Compte désactivé (Test R1)', email: 'felix@quincaillerie.bj', pass: 'felix123' },
];

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!email.trim() || !motDePasse) {
      setError('Veuillez saisir votre email et votre mot de passe.');
      return;
    }

    setLoading(true);
    try {
      const user = await login({ email, motDePasse });
      navigate(getHomeRouteForRole(user.role), { replace: true });
    } catch (err) {
      setError(normalizeError(err).message);
    } finally {
      setLoading(false);
    }
  }

  function fillDemo(account) {
    setEmail(account.email);
    setMotDePasse(account.pass);
    setError('');
  }

  return (
    <AuthLayout>
      <div className="rounded-xl border-[1.5px] border-brand-primary bg-white p-5 shadow-card space-y-5">
        <div>
          <h2 className="text-xl font-extrabold text-brand-primary">Prise de service</h2>
          <p className="text-sm text-slate-600">
            Connectez-vous avec votre compte employé.
          </p>
        </div>

        {error && (
          <Alert type="error" title="Connexion refusée">
            {error}
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Email professionnel"
            name="email"
            type="email"
            required
            placeholder="nom@quincaillerie.bj"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <Input
            label="Mot de passe"
            name="motDePasse"
            type="password"
            required
            placeholder="••••••••"
            value={motDePasse}
            onChange={(e) => setMotDePasse(e.target.value)}
          />

          <Button type="submit" variant="cta" loading={loading} className="w-full">
            <LogIn className="h-5 w-5" />
            <span>Se connecter</span>
          </Button>
        </form>

        <div className="border-t border-slate-200 pt-4 space-y-2">
          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-500">
            <ShieldAlert className="h-4 w-4 text-brand-accent" />
            <span>Comptes de démonstration (Phase 1)</span>
          </p>
          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.email}
                type="button"
                onClick={() => fillDemo(acc)}
                className="min-h-[40px] rounded-lg border border-slate-300 bg-surface-container-low px-2.5 py-1.5 text-left text-xs font-semibold text-brand-primary hover:border-brand-primary"
              >
                {acc.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </AuthLayout>
  );
}
