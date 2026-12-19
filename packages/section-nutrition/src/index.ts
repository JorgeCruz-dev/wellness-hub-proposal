import { lazy } from 'react';
import { Apple } from 'lucide-react';
import type { SectionDefinition } from '@wellness/ui';
import en from './locales/en.json';
import es from './locales/es.json';

export const NutritionSection: SectionDefinition = {
  key: 'nutrition',
  path: 'nutrition',
  icon: Apple,
  accent: 'var(--color-section-nutrition)',
  namespace: 'nutrition',
  translations: { en, es },
  Page: lazy(() => import('./NutritionSection')),
};
