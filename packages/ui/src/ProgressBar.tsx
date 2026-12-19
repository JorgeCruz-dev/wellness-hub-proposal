export function ProgressBar({ value, color, label }: { value: number; color: string; label: string }) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={clamped}
      className="h-2 w-full overflow-hidden rounded-full bg-surface-subtle"
    >
      <div className="h-full rounded-full transition-[width]" style={{ width: `${clamped}%`, backgroundColor: color }} />
    </div>
  );
}
