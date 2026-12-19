import type { ComponentType, LazyExoticComponent } from 'react';
import type { LucideIcon } from 'lucide-react';
import type { SectionKey } from '@wellness/contracts';

/**
 * What each section package gives the shell. Adding a sixth section = one new package + one line in the shell.
 */
export type SectionDefinition = {
  key: SectionKey;
  /** Route path under the shell, e.g. "exercise". */
  path: string;
  icon: LucideIcon;
  /** CSS color of the section accent (from tokens). */
  accent: string;
  /** i18next namespace the section registers; must contain `title` and `description`. */
  namespace: string;
  translations: { en: Record<string, unknown>; es: Record<string, unknown> };
  Page: LazyExoticComponent<ComponentType>;
};
