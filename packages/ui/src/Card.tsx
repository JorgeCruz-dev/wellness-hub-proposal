import type { HTMLAttributes } from 'react';
import { cx } from './cx';

type Tone = 'default' | 'subtle' | 'brand';

const TONES: Record<Tone, string> = {
  default: 'bg-surface',
  subtle: 'bg-surface-subtle',
  brand: 'bg-brand-navy text-white dark:bg-surface dark:text-ink',
};

export type CardProps = HTMLAttributes<HTMLDivElement> & { tone?: Tone; padded?: boolean };

export function Card({ tone = 'default', padded = true, className, ...props }: CardProps) {
  return (
    <div
      className={cx('rounded-card border border-line shadow-xs', TONES[tone], padded && 'p-5', className)}
      {...props}
    />
  );
}
