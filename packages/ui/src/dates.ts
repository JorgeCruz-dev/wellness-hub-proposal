/** Spanish follows Mexican conventions; English follows US conventions. */
export const intlLocale = (locale: string) => (locale === 'es' ? 'es-MX' : locale === 'en' ? 'en-US' : locale);

const pad = (n: number) => String(n).padStart(2, '0');

/** Local calendar date as `YYYY-MM-DD`, optionally shifted by whole days. */
export const isoDay = (offsetDays = 0, from = new Date()) => {
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + offsetDays);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const parseDay = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y!, m! - 1, d!);
};

const capitalize = (text: string, locale: string) => text.charAt(0).toLocaleUpperCase(intlLocale(locale)) + text.slice(1);

export const formatDay = (iso: string, locale: string, options: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric', month: 'short' }) =>
  capitalize(new Intl.DateTimeFormat(intlLocale(locale), options).format(parseDay(iso)), locale);

export const formatInt = (value: number, locale: string) => new Intl.NumberFormat(intlLocale(locale)).format(value);
