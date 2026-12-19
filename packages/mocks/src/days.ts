const pad = (n: number) => String(n).padStart(2, '0');

/** Local calendar date as `YYYY-MM-DD`, shifted by whole days. Seeds use it so the demo always looks current. */
export const isoDay = (offsetDays = 0) => {
  const now = new Date();
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offsetDays);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const lastDays = (count: number) => Array.from({ length: count }, (_, i) => isoDay(i - count + 1));

/** Consecutive days with activity, ending today (or yesterday, so the streak survives until tonight). */
export const streakFrom = (activeDays: Set<string>) => {
  let offset = activeDays.has(isoDay(0)) ? 0 : -1;
  let streak = 0;
  while (activeDays.has(isoDay(offset))) {
    streak += 1;
    offset -= 1;
  }
  return streak;
};
