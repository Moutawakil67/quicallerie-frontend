import { useEffect, useState } from 'react';
import { Wifi, WifiOff, RefreshCw } from 'lucide-react';
import {
  getOfflineQueue,
  isAppOnline,
  isOfflineSimulated,
  setOfflineSimulated,
  syncOfflineQueue,
} from '../../lib/offline/syncQueue';

export function OfflineIndicator() {
  const [online, setOnline] = useState(isAppOnline());
  const [pendingCount, setPendingCount] = useState(getOfflineQueue().length);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    const refresh = () => {
      setOnline(isAppOnline());
      setPendingCount(getOfflineQueue().length);
    };
    window.addEventListener('online', refresh);
    window.addEventListener('offline', refresh);
    window.addEventListener('quincaillerie-network-change', refresh);
    return () => {
      window.removeEventListener('online', refresh);
      window.removeEventListener('offline', refresh);
      window.removeEventListener('quincaillerie-network-change', refresh);
    };
  }, []);

  async function handleSync() {
    if (!online || syncing || pendingCount === 0) return;
    setSyncing(true);
    try {
      await syncOfflineQueue();
    } finally {
      setSyncing(false);
    }
  }

  function handleToggleDemoOffline() {
    setOfflineSimulated(!isOfflineSimulated());
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <button
        type="button"
        onClick={handleToggleDemoOffline}
        title="Cliquer pour basculer le mode hors ligne (test CDC §16)"
        className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3 text-xs font-bold transition ${
          online
            ? 'border-btp-success-border bg-btp-success-light text-btp-success-dark'
            : 'border-btp-danger-border bg-btp-danger-light text-btp-danger-dark'
        }`}
      >
        {online ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
        <span>
          {online
            ? 'En ligne'
            : `Hors ligne${pendingCount > 0 ? ` • ${pendingCount} en attente` : ''}`}
        </span>
      </button>

      {online && pendingCount > 0 && (
        <button
          type="button"
          onClick={handleSync}
          disabled={syncing}
          className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-brand-accent bg-brand-accent-light px-3 text-xs font-bold text-brand-accent-hover"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
          <span>Synchroniser ({pendingCount})</span>
        </button>
      )}
    </div>
  );
}
