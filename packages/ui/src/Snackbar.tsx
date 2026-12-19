import { useSyncExternalStore } from 'react';
import { AlertTriangle, CheckCircle2, X, XCircle } from 'lucide-react';
import { cx } from './cx';

/**
 * Snackbar: a short confirmation fixed at the bottom of the page.
 *
 * Any code can call `snackbar.show(...)`. It slides up from the bottom, stays for 10 seconds,
 * pauses while hovered or focused, and has a close button. A new message replaces the current one.
 */
export type SnackbarTone = 'success' | 'error' | 'warning';
export type SnackbarInput = { message: string; tone?: SnackbarTone };
type Item = { id: number; message: string; tone: SnackbarTone };

export const SNACKBAR_DURATION_MS = 5_000;

let current: Item | null = null;
let nextId = 1;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((listener) => listener());

export const snackbar = {
  show({ message, tone = 'success' }: SnackbarInput) {
    current = { id: nextId++, message, tone };
    emit();
  },
  dismiss() {
    current = null;
    emit();
  },
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const TONES: Record<SnackbarTone, { icon: typeof CheckCircle2; className: string; iconClass: string; bar: string }> = {
  success: { icon: CheckCircle2, className: 'border-status-success/40', iconClass: 'text-status-success dark:text-green-300', bar: 'bg-status-success dark:bg-green-300' },
  warning: { icon: AlertTriangle, className: 'border-status-warning/50', iconClass: 'text-status-warning dark:text-orange-300', bar: 'bg-status-warning dark:bg-orange-300' },
  error: { icon: XCircle, className: 'border-status-error/50', iconClass: 'text-status-error dark:text-red-300', bar: 'bg-status-error dark:bg-red-300' },
};

export function SnackbarHost({ closeLabel }: { closeLabel: string }) {
  const item = useSyncExternalStore(subscribe, () => current);
  if (!item) return null;
  const tone = TONES[item.tone];
  const Icon = tone.icon;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center p-4 sm:p-6">
      <div
        key={item.id}
        data-snackbar
        data-tone={item.tone}
        role={item.tone === 'error' ? 'alert' : 'status'}
        aria-live={item.tone === 'error' ? 'assertive' : 'polite'}
        className={cx(
          'wp-snackbar pointer-events-auto relative w-full max-w-sm overflow-hidden rounded-xl border bg-surface text-ink shadow-lg',
          tone.className,
        )}
      >
        <div className="flex items-start gap-3 px-4 py-3 pr-2">
          <Icon aria-hidden className={cx('mt-0.5 size-5 shrink-0', tone.iconClass)} />
          <p className="flex-1 text-sm font-medium">{item.message}</p>
          <button
            type="button"
            onClick={() => snackbar.dismiss()}
            aria-label={closeLabel}
            title={closeLabel}
            className="-my-1 rounded-full p-1.5 text-ink-muted hover:bg-surface-subtle hover:text-ink focus-visible:outline-2 focus-visible:outline-focus"
          >
            <X aria-hidden className="size-4" />
          </button>
        </div>
        {/* Countdown: when it runs out the snackbar closes. Hover or focus pauses it. */}
        <div
          aria-hidden
          className={cx('wp-snackbar-countdown h-1 origin-left', tone.bar)}
          style={{ animationDuration: `${SNACKBAR_DURATION_MS}ms` }}
          onAnimationEnd={() => snackbar.dismiss()}
        />
      </div>
    </div>
  );
}
