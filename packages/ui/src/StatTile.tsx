import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Card } from './Card';

/** A single headline number with its label. */
export function StatTile({ icon: Icon, label, value, hint, color }: { icon: LucideIcon; label: string; value: ReactNode; hint?: ReactNode; color: string }) {
  return (
    <Card>
      <p className="flex items-center gap-2 text-sm text-ink-muted">
        <Icon className="size-4" style={{ color }} aria-hidden />
        {label}
      </p>
      <p className="mt-2 text-3xl font-medium text-ink-strong">{value}</p>
      {hint && <div className="mt-2 text-sm text-ink-muted">{hint}</div>}
    </Card>
  );
}
