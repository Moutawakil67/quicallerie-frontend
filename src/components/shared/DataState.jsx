import { Alert } from '../ui/Alert';
import { Button } from '../ui/Button';
import { EmptyState } from '../ui/EmptyState';
import { Spinner } from '../ui/Spinner';

export function DataState({
  loading,
  error,
  empty,
  onRetry,
  emptyTitle = 'Aucun élément',
  emptyDescription,
  emptyAction,
  children,
}) {
  if (loading) {
    return <Spinner />;
  }

  if (error) {
    return (
      <Alert type="error" title="Erreur de chargement">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <span>{error}</span>
          {onRetry && (
            <Button variant="secondary" onClick={onRetry} className="min-h-[36px] py-1 text-xs">
              Réessayer
            </Button>
          )}
        </div>
      </Alert>
    );
  }

  if (empty) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    );
  }

  return children;
}
