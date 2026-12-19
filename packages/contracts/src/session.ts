import { z } from 'zod';
import { Locale } from './common';

export const Role = z.enum(['user', 'admin']);
export type Role = z.infer<typeof Role>;

export const Profile = z.object({
  id: z.string(),
  displayName: z.string(),
  jobTitle: z.string(),
  department: z.string(),
  role: Role,
  locale: Locale,
  avatarInitials: z.string().max(3),
});
export type Profile = z.infer<typeof Profile>;
