import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { AuthLayout } from '../../../app/layouts/AuthLayout';
import { useAuth } from '../../../auth/useAuth';
import { getHomeRouteForRole } from '../../../lib/permissions';
import { normalizeError } from '../../../lib/api/errors';
import { Input } from '../../../components/ui/Input';
import { Button } from '../../../components/ui/Button';
import { Alert } from '../../../components/ui/Alert';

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
      </div>
    </AuthLayout>
  );
}
