import { useSyncExternalStore } from 'react';
import { WifiOff } from 'lucide-react';

const subscribe = (callback: () => void) => {
  window.addEventListener('online', callback);
  window.addEventListener('offline', callback);

  return () => {
    window.removeEventListener('online', callback);
    window.removeEventListener('offline', callback);
  };
};

const getSnapshot = () => navigator.onLine;

const getServerSnapshot = () => true;

export function OfflineBanner() {
  const isOnline = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="flex items-center justify-center gap-2 bg-warn/10 px-4 py-2 text-sm font-medium text-warn"
    >
      <WifiOff size={16} aria-hidden="true" />
      You are offline. Changes will not be saved.
    </div>
  );
}