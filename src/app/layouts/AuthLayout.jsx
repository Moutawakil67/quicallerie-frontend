import { Hammer } from 'lucide-react';
import { OfflineIndicator } from '../../components/shared/OfflineIndicator';

export function AuthLayout({ children }) {
  return (
    <div className="min-h-screen bg-surface px-4 py-6 flex flex-col justify-between">
      <div className="mx-auto w-full max-w-md space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-primary text-white">
              <Hammer className="h-6 w-6 text-brand-accent" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-brand-primary">
                Quincaillerie Pro <span className="rounded bg-brand-accent px-1.5 py-0.5 text-xs text-white">BJ</span>
              </h1>
              <p className="text-xs font-medium text-slate-600">
                Gestion Multi-Agences • Bénin
              </p>
            </div>
          </div>
          <OfflineIndicator />
        </div>

        <main>{children}</main>
      </div>

      <footer className="mx-auto mt-8 w-full max-w-md text-center text-xs text-slate-500">
        Phase 1 — Socle opérationnel (Auth, Stock, Caisse espèces)
      </footer>
    </div>
  );
}
