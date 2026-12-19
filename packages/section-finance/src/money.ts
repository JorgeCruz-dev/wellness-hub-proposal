import { CURRENCY } from '@wellness/contracts';
import { intlLocale } from '@wellness/ui';

export const formatMoney = (value: number, locale: string) =>
  new Intl.NumberFormat(intlLocale(locale), { style: 'currency', currency: CURRENCY, maximumFractionDigits: 0 }).format(value);

export const formatPercent = (value: number, locale: string) =>
  new Intl.NumberFormat(intlLocale(locale), { style: 'percent', maximumFractionDigits: 0 }).format(value);
