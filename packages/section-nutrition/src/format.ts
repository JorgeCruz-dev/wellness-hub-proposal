/** Spanish follows Mexican conventions (decimal point); English follows US conventions. */
const intl = (locale: string) => (locale === 'es' ? 'es-MX' : locale === 'en' ? 'en-US' : locale);

/** Dates and times come from the API as `YYYY-MM-DD` and `HH:mm`; show them in the user's language. */
export const formatDate = (isoDate: string, locale: string) => {
  const [y, m, d] = isoDate.split('-').map(Number);
  const text = new Intl.DateTimeFormat(intl(locale), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(
    new Date(y!, m! - 1, d!),
  );
  // Spanish weekdays are lower case; start the sentence with a capital letter.
  return text.charAt(0).toLocaleUpperCase(intl(locale)) + text.slice(1);
};

export const formatTime = (time: string, locale: string) => {
  const [h, min] = time.split(':').map(Number);
  return new Intl.DateTimeFormat(intl(locale), { hour: 'numeric', minute: '2-digit' }).format(new Date(2000, 0, 1, h!, min!));
};

export const formatNumber = (value: number, locale: string, digits = 0) =>
  new Intl.NumberFormat(intl(locale), { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(value);
