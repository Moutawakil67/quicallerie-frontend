import { Inbox } from 'lucide-react';

export function EmptyState({ title = 'Aucun élément', description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border-[1.5px] border-dashed border-slate-300 bg-white px-4 py-10 text-center">
      <Inbox className="mb-2 h-9 w-9 text-slate-400" />
      <p className="text-base font-bold text-brand-primary">{title}</p>
      {description && <p className="mt-1 max-w-sm text-sm text-slate-600">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
