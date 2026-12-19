import { Bike, Dumbbell, Footprints, PersonStanding, Sparkles, Waves, Zap, type LucideIcon } from 'lucide-react';
import type { ActivityType } from '@wellness/contracts';

export const ACTIVITY_ICON: Record<ActivityType, LucideIcon> = {
  walking: Footprints,
  running: Zap,
  cycling: Bike,
  strength: Dumbbell,
  yoga: PersonStanding,
  swimming: Waves,
  other: Sparkles,
};
