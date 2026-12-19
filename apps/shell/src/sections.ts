import type { SectionDefinition } from '@wellness/ui';
import { MentalHealthSection } from '@wellness/section-mental-health';
import { ExerciseSection } from '@wellness/section-exercise';
import { NutritionSection } from '@wellness/section-nutrition';
import { MeditationSection } from '@wellness/section-meditation';
import { FinanceSection } from '@wellness/section-finance';

/** The menu order. A new section is one import and one entry here. */
export const sections: SectionDefinition[] = [
  MentalHealthSection,
  ExerciseSection,
  NutritionSection,
  MeditationSection,
  FinanceSection,
];
