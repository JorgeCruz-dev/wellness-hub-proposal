import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { formatDay } from '@wellness/ui';

type Day = { date: string; mood: number | null };

const W = 560;
const H = 180;
const PAD = { top: 16, right: 12, bottom: 28, left: 12 };

/**
 * Mood over the last 14 days: one series, so one color and no legend.
 * Days without a check-in break the line. Hover shows the day and mood; a hidden table carries the same data.
 */
export function MoodTrend({ days, locale }: { days: Day[]; locale: string }) {
  const { t } = useTranslation('mental-health');
  const [active, setActive] = useState<number | null>(null);
  const x = (i: number) => PAD.left + (i * (W - PAD.left - PAD.right)) / (days.length - 1);
  const y = (mood: number) => PAD.top + ((5 - mood) * (H - PAD.top - PAD.bottom)) / 4;

  // Split into runs of consecutive check-ins so gaps stay visible.
  const runs: { i: number; mood: number }[][] = [];
  days.forEach((d, i) => {
    if (d.mood === null) return;
    const last = runs.at(-1);
    if (last && last.at(-1)!.i === i - 1) last.push({ i, mood: d.mood });
    else runs.push([{ i, mood: d.mood }]);
  });

  const activeDay = active === null ? null : days[active];

  return (
    <figure className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={t('trend.title')}>
        {[1, 3, 5].map((level) => (
          <line key={level} x1={PAD.left} x2={W - PAD.right} y1={y(level)} y2={y(level)} stroke="currentColor" strokeOpacity={0.1} />
        ))}
        {runs.map((run) => (
          <polyline
            key={run[0]!.i}
            fill="none"
            stroke="var(--color-section-mental-health)"
            strokeWidth={2}
            strokeLinejoin="round"
            points={run.map((p) => `${x(p.i)},${y(p.mood)}`).join(' ')}
          />
        ))}
        {days.map((d, i) =>
          d.mood === null ? null : (
            <circle key={d.date} cx={x(i)} cy={y(d.mood)} r={active === i ? 6 : 4} fill="var(--color-section-mental-health)" stroke="var(--color-surface)" strokeWidth={2} />
          ),
        )}
        {days.map((d, i) => (
          <rect
            key={`hit-${d.date}`}
            x={x(i) - (W - PAD.left - PAD.right) / (days.length - 1) / 2}
            y={0}
            width={(W - PAD.left - PAD.right) / (days.length - 1)}
            height={H}
            fill="transparent"
            onMouseEnter={() => setActive(i)}
            onMouseLeave={() => setActive(null)}
          />
        ))}
        {days.map((d, i) =>
          i % 2 === 1 ? (
            <text key={`label-${d.date}`} x={x(i)} y={H - 8} textAnchor={i === days.length - 1 ? 'end' : 'middle'} className="fill-ink-muted text-[11px]">
              {formatDay(d.date, locale, { day: 'numeric', month: 'short' })}
            </text>
          ) : null,
        )}
      </svg>
      {activeDay && active !== null && (
        <div
          className="pointer-events-none absolute -translate-x-1/2 rounded-md border border-line bg-surface px-2 py-1 text-xs whitespace-nowrap text-ink shadow-md"
          style={{ left: `${(x(active) / W) * 100}%`, top: 0 }}
        >
          {formatDay(activeDay.date, locale)}: <strong>{activeDay.mood === null ? t('trend.none') : t(`moods.${activeDay.mood}`)}</strong>
        </div>
      )}
      <table className="sr-only">
        <caption>{t('trend.title')}</caption>
        <tbody>
          {days.map((d) => (
            <tr key={d.date}>
              <th scope="row">{formatDay(d.date, locale, { weekday: 'long', day: 'numeric', month: 'long' })}</th>
              <td>{d.mood === null ? t('trend.none') : t(`moods.${d.mood}`)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
