import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSIONS_KEY } from '../permissions/permissions.decorator';
import { PermissionFlag, PermissionManager, Permission } from '../permissions/permissions.constants';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredPermissions = this.reflector.getAllAndOverride<PermissionFlag[]>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredPermissions || requiredPermissions.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('Utilisateur non authentifié');
    }

    if (user.baseRole === 'ADMIN') {
      return true;
    }

    const combinedPermissions = this.getCombinedPermissions(user);

    if (PermissionManager.has(combinedPermissions, Permission.ADMINISTRATOR)) {
      return true;
    }

    const hasPermission = requiredPermissions.some((permission) =>
      PermissionManager.has(combinedPermissions, permission),
    );

    if (!hasPermission) {
      throw new ForbiddenException(
        'Vous n\'avez pas les permissions nécessaires pour accéder à cette ressource',
      );
    }

    return true;
  }

  private getCombinedPermissions(user: any): bigint {
    if (!user.roles || user.roles.length === 0) {
      return BigInt(0);
    }

    return user.roles.reduce((acc: bigint, role: any) => {
      return acc | BigInt(role.permissions);
    }, BigInt(0));
  }
}
