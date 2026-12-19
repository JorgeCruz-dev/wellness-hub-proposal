import { useState } from 'react';
import { formatDay } from './dates';

type Day = { date: string; minutes: number };

/**
 * Minutes per day for the last 7 days: one series, so one color and no legend.
 * Bars grow from the baseline with rounded tops; hovering or focusing a day shows its value.
 * A visually hidden table carries the same numbers for screen readers.
 */
export function WeekBars({
  days,
  color,
  locale,
  label,
  valueLabel,
}: {
  days: Day[];
  color: string;
  locale: string;
  label: string;
  valueLabel: (minutes: number) => string;
}) {
  const [active, setActive] = useState<string | null>(null);
  const max = Math.max(30, ...days.map((d) => d.minutes));
  const height = 140;

  return (
    <figure>
      <div className="relative flex items-end gap-2 border-b border-line" style={{ height }} aria-hidden>
        {days.map((day) => {
          const barHeight = day.minutes === 0 ? 0 : Math.max(4, (day.minutes / max) * (height - 24));
          const isActive = active === day.date;
          return (
            <div
              key={day.date}
              className="relative flex h-full flex-1 cursor-default items-end justify-center"
              onMouseEnter={() => setActive(day.date)}
              onMouseLeave={() => setActive(null)}
            >
              {isActive && (
                <span className="absolute z-10 -translate-y-1 whitespace-nowrap rounded-md border border-line bg-surface px-2 py-1 text-xs text-ink shadow-md" style={{ bottom: barHeight + 4 }}>
                  {formatDay(day.date, locale)}: <strong>{valueLabel(day.minutes)}</strong>
                </span>
              )}
              <div
                className="w-full max-w-9 rounded-t transition-opacity"
                style={{ height: barHeight, backgroundColor: color, opacity: active && !isActive ? 0.55 : 1 }}
              />
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex gap-2 text-center text-xs text-ink-muted" aria-hidden>
        {days.map((day) => (
          <span key={day.date} className="flex-1">
            {formatDay(day.date, locale, { weekday: 'short' })}
          </span>
        ))}
      </div>
      <table className="sr-only">
        <caption>{label}</caption>
        <tbody>
          {days.map((day) => (
            <tr key={day.date}>
              <th scope="row">{formatDay(day.date, locale, { weekday: 'long', day: 'numeric', month: 'long' })}</th>
              <td>{valueLabel(day.minutes)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
