import type { ReactNode } from 'react';
import { cx } from './cx';

type Tone = 'neutral' | 'info' | 'success' | 'warning';

const TONES: Record<Tone, string> = {
  neutral: 'bg-surface-subtle text-ink-muted border-line',
  info: 'bg-brand-blue/10 text-link border-brand-blue/30',
  success: 'bg-status-success/10 text-status-success border-status-success/30 dark:text-green-300',
  warning: 'bg-status-warning/10 text-status-warning border-status-warning/30 dark:text-orange-300',
};

export function Badge({ tone = 'neutral', children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span className={cx('inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium', TONES[tone])}>
      {children}
    </span>
  );
}
