import { lazy } from 'react';
import { PiggyBank } from 'lucide-react';
import type { SectionDefinition } from '@wellness/ui';
import en from './locales/en.json';
import es from './locales/es.json';

export const FinanceSection: SectionDefinition = {
  key: 'finance',
  path: 'finance',
  icon: PiggyBank,
  accent: 'var(--color-section-finance)',
  namespace: 'finance',
  translations: { en, es },
  Page: lazy(() => import('./FinanceSection')),
};
