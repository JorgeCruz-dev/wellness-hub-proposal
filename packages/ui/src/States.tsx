import type { ReactNode } from 'react';
import { AlertTriangle, Inbox, Loader2 } from 'lucide-react';
import { Button } from './Button';

export function LoadingState({ label }: { label: string }) {
  return (
    <div role="status" className="flex items-center gap-3 py-12 text-ink-muted">
      <Loader2 className="size-5 animate-spin" aria-hidden />
      {label}
    </div>
  );
}

export function ErrorState({ title, retryLabel, onRetry }: { title: string; retryLabel: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-start gap-3 rounded-card border border-status-error/40 bg-status-error/5 p-5">
      <div className="flex items-center gap-2 font-medium text-status-error">
        <AlertTriangle className="size-5" aria-hidden />
        {title}
      </div>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          {retryLabel}
        </Button>
      )}
    </div>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-card border border-dashed border-line py-12 text-center text-ink-muted">
      <Inbox className="size-8" aria-hidden />
      <p className="font-medium text-ink">{title}</p>
      {children}
    </div>
  );
}
