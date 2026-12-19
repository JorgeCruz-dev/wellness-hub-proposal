import { lazy } from 'react';
import { Flower2 } from 'lucide-react';
import type { SectionDefinition } from '@wellness/ui';
import en from './locales/en.json';
import es from './locales/es.json';

export const MeditationSection: SectionDefinition = {
  key: 'meditation',
  path: 'meditation',
  icon: Flower2,
  accent: 'var(--color-section-meditation)',
  namespace: 'meditation',
  translations: { en, es },
  Page: lazy(() => import('./MeditationSection')),
};
