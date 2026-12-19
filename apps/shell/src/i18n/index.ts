import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { DEFAULT_LOCALE, Locale } from '@wellness/contracts';
import { sections } from '../sections';
import en from './locales/en.json';
import es from './locales/es.json';

const STORAGE_KEY = 'wellness:locale';

export const savedLocale = (): Locale => {
  const parsed = Locale.safeParse(localStorage.getItem(STORAGE_KEY));
  return parsed.success ? parsed.data : DEFAULT_LOCALE;
};

export const saveLocale = (locale: Locale) => localStorage.setItem(STORAGE_KEY, locale);

export async function setupI18n() {
  const resources: Record<Locale, Record<string, Record<string, unknown>>> = {
    en: { common: en },
    es: { common: es },
  };
  // Each section ships its own namespace.
  for (const section of sections) {
    resources.en[section.namespace] = section.translations.en;
    resources.es[section.namespace] = section.translations.es;
  }

  await i18n.use(initReactI18next).init({
    resources,
    lng: savedLocale(),
    fallbackLng: DEFAULT_LOCALE,
    defaultNS: 'common',
    interpolation: { escapeValue: false },
  });
  document.documentElement.lang = i18n.language;
  i18n.on('languageChanged', (lng) => {
    document.documentElement.lang = lng;
  });
  return i18n;
}

export { i18n };
