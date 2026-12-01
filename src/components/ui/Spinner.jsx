import { Loader2 } from 'lucide-react';

export function Spinner({ label = 'Chargement...' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-8 text-slate-600">
      <Loader2 className="h-7 w-7 animate-spin text-brand-accent" />
      <span className="text-sm font-semibold">{label}</span>
    </div>
  );
}
