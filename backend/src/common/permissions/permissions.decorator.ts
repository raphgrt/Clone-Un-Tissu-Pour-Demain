import { SetMetadata } from '@nestjs/common';
import { PermissionFlag } from './permissions.constants';

export const PERMISSIONS_KEY = 'permissions';

/**
 * Décorateur pour définir les permissions requises sur une route
 * L'utilisateur doit avoir AU MOINS UNE des permissions listées
 */
export const RequirePermissions = (...permissions: PermissionFlag[]) =>
  SetMetadata(PERMISSIONS_KEY, permissions);
