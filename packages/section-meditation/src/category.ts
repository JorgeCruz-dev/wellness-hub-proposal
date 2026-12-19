import { Brain, CloudMoon, Target, Wind, type LucideIcon } from 'lucide-react';
import type { MeditationCategory } from '@wellness/contracts';

export const CATEGORY_ICON: Record<MeditationCategory, LucideIcon> = { focus: Target, stress: Brain, sleep: CloudMoon, breathing: Wind };
