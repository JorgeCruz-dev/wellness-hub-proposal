import { lazy } from 'react';
import { Dumbbell } from 'lucide-react';
import type { SectionDefinition } from '@wellness/ui';
import en from './locales/en.json';
import es from './locales/es.json';

export const ExerciseSection: SectionDefinition = {
  key: 'exercise',
  path: 'exercise',
  icon: Dumbbell,
  accent: 'var(--color-section-exercise)',
  namespace: 'exercise',
  translations: { en, es },
  Page: lazy(() => import('./ExerciseSection')),
};
