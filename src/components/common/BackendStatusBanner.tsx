import { AlertTriangle } from 'lucide-react';
import { useStore } from '@/contexts/StoreContext';

export function BackendStatusBanner() {
  const { dbError } = useStore();

  if (!dbError || import.meta.env.PROD) return null;

  return (
    <div className="no-print border-b border-amber-200 bg-amber-50/90 px-4 py-2.5 text-xs text-amber-950">
      <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 text-center">
        <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0" />
        <p>
          <strong>Backend Connection Notice:</strong> {dbError} — Start the Express API with{' '}
          <code className="rounded bg-amber-100 px-1 py-0.5">npm run server</code> and configure{' '}
          <code className="rounded bg-amber-100 px-1 py-0.5">MONGODB_URI</code> in{' '}
          <code className="rounded bg-amber-100 px-1 py-0.5">.env</code>.
        </p>
      </div>
    </div>
  );
}
