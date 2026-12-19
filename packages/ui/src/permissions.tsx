import { createContext, useContext, type ReactNode } from 'react';
import type { Permission } from '@wellness/contracts';

/** The shell provides the current user's permission check; sections only ask `useCan()('...')`. */
const PermissionContext = createContext<(permission: Permission) => boolean>(() => false);

export function PermissionProvider({ can, children }: { can: (permission: Permission) => boolean; children: ReactNode }) {
  return <PermissionContext.Provider value={can}>{children}</PermissionContext.Provider>;
}

export const useCan = () => useContext(PermissionContext);
