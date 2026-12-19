import { lazy } from 'react';
import { Brain } from 'lucide-react';
import type { SectionDefinition } from '@wellness/ui';
import en from './locales/en.json';
import es from './locales/es.json';

export const MentalHealthSection: SectionDefinition = {
  key: 'mental-health',
  path: 'mental-health',
  icon: Brain,
  accent: 'var(--color-section-mental-health)',
  namespace: 'mental-health',
  translations: { en, es },
  Page: lazy(() => import('./MentalHealthSection')),
};
