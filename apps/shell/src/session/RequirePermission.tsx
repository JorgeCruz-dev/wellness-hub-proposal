import type { ReactNode } from 'react';
import type { Permission } from '@wellness/contracts';
import { useSession } from './SessionContext';
import { ForbiddenPage } from '../pages/ErrorPages';

export function RequirePermission({ permission, children }: { permission: Permission; children: ReactNode }) {
  const { can } = useSession();
  return can(permission) ? children : <ForbiddenPage />;
}
