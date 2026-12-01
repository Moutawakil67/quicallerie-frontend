import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Hammer, LogOut } from 'lucide-react';
import { useAuth } from '../../auth/useAuth';
import { getNavItems } from '../../config/nav';
import { ROLE_LABELS } from '../../config/constants';
import { AgencySwitcher } from '../../components/shared/AgencySwitcher';
import { OfflineIndicator } from '../../components/shared/OfflineIndicator';

export function AppLayout() {
  const { user, can, logout } = useAuth();
  const navigate = useNavigate();

  const items = getNavItems(user?.role).filter(
    (item) => !item.permission || can(item.permission)
  );
  const mobileItems = items.filter((item) => item.mobilePrimary).slice(0, 4);

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="min-h-screen bg-surface pb-20 md:flex md:pb-0">
      {/* Sidebar desktop */}
      <aside className="hidden w-64 shrink-0 flex-col border-r-[1.5px] border-brand-primary bg-brand-primary text-white md:flex print:hidden">
        <div className="flex items-center gap-2.5 border-b border-slate-700 px-4 py-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-accent text-white">
            <Hammer className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-extrabold">Quincaillerie Pro</p>
            <p className="truncate text-xs text-slate-300">
              {ROLE_LABELS[user?.role] || user?.role}
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/dashboard'}
                className={({ isActive }) =>
                  `flex min-h-[42px] items-center gap-3 rounded-lg px-3 text-sm font-semibold transition ${
                    isActive
                      ? 'bg-brand-accent text-white'
                      : 'text-slate-200 hover:bg-brand-secondary'
                  }`
                }
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-slate-700 p-3">
          <div className="mb-2 px-2">
            <p className="truncate text-sm font-bold">{user?.nom}</p>
            <p className="truncate text-xs text-slate-400">{user?.email}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex min-h-[44px] w-full items-center gap-2 rounded-lg px-3 text-sm font-bold text-red-300 hover:bg-brand-secondary"
          >
            <LogOut className="h-4 w-4" />
            <span>Déconnexion</span>
          </button>
        </div>
      </aside>

      {/* Contenu principal */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b-[1.5px] border-slate-300 bg-white px-4 py-2.5 print:hidden">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 md:hidden">
              <Hammer className="h-5 w-5 text-brand-accent" />
              <span className="text-sm font-extrabold text-brand-primary">
                {user?.nom}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 md:ml-auto">
              <AgencySwitcher />
              <OfflineIndicator />
              <button
                type="button"
                onClick={handleLogout}
                aria-label="Déconnexion"
                className="flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-300 px-2.5 text-xs font-bold text-btp-danger hover:bg-btp-danger-light md:hidden"
              >
                <LogOut className="h-4 w-4" />
                <span>Quitter</span>
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 md:p-6">
          <Outlet />
        </main>
      </div>

      {/* Navigation mobile en bas d'ecran */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 flex justify-around border-t-[1.5px] border-brand-primary bg-white md:hidden print:hidden">
        {mobileItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/dashboard'}
              className={({ isActive }) =>
                `flex flex-1 min-h-[56px] flex-col items-center justify-center gap-0.5 px-1 text-[11px] font-bold ${
                  isActive ? 'bg-brand-accent-light text-brand-accent' : 'text-slate-600'
                }`
              }
            >
              <Icon className="h-5 w-5" />
              <span className="truncate max-w-full">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
