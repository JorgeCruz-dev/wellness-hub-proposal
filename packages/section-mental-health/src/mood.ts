import { Angry, Frown, Laugh, Meh, Smile, type LucideIcon } from 'lucide-react';

export const MOODS: { value: 1 | 2 | 3 | 4 | 5; icon: LucideIcon }[] = [
  { value: 1, icon: Angry },
  { value: 2, icon: Frown },
  { value: 3, icon: Meh },
  { value: 4, icon: Smile },
  { value: 5, icon: Laugh },
];

export const moodIcon = (mood: number) => MOODS[Math.min(4, Math.max(0, Math.round(mood) - 1))]!.icon;
