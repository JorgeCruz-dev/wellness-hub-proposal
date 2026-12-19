import type { Role } from './session';

/**
 * Screens check permissions, never role names, so new roles can be added later
 * by editing this table only.
 */
export type Permission =
  | 'content:read'
  | 'content:review'
  | 'content:publish'
  | 'nutrition:manage'
  | 'demo:reset';

const GRANTS: Record<Role, readonly Permission[]> = {
  user: ['content:read', 'demo:reset'],
  admin: ['content:read', 'content:review', 'content:publish', 'nutrition:manage', 'demo:reset'],
};

export const can = (role: Role, permission: Permission): boolean => GRANTS[role].includes(permission);
