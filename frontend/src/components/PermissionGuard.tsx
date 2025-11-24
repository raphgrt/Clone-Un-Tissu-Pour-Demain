'use client';

import { ReactNode } from 'react';
import { usePermissions } from '@/hooks/usePermissions';
import { Card, CardContent } from '@/components/ui/card';
import { ShieldOff } from 'lucide-react';

interface PermissionGuardProps {
  children: ReactNode;
  permission?: bigint;
  permissions?: bigint[];
  requireAll?: boolean;
  fallback?: ReactNode;
  baseRole?: 'ADMIN' | 'MODERATOR' | 'MEMBER';
  customCheck?: () => boolean;
}

/**
 * Composant qui affiche son contenu uniquement si l'utilisateur a les permissions requises
 */
export function PermissionGuard({
  children,
  permission,
  permissions,
  requireAll = false,
  fallback,
  baseRole,
  customCheck,
}: PermissionGuardProps) {
  const { user, hasPermission, hasAllPermissions, hasAnyPermission } = usePermissions();

  if (baseRole && user?.baseRole !== baseRole && user?.baseRole !== 'ADMIN') {
    return fallback || <PermissionDenied />;
  }

  if (customCheck && !customCheck()) {
    return fallback || <PermissionDenied />;
  }

  if (permission && !hasPermission(permission)) {
    return fallback || <PermissionDenied />;
  }

  if (permissions) {
    const hasAccess = requireAll
      ? hasAllPermissions(...permissions)
      : hasAnyPermission(...permissions);

    if (!hasAccess) {
      return fallback || <PermissionDenied />;
    }
  }

  return <>{children}</>;
}

/**
 * Composant affiché par défaut quand l'utilisateur n'a pas la permission
 */
function PermissionDenied() {
  return (
    <Card className="border-2 border-dashed">
      <CardContent className="pt-12 pb-12 text-center">
        <ShieldOff className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold mb-2">Accès Restreint</h3>
        <p className="text-muted-foreground">
          Vous n'avez pas les permissions nécessaires pour accéder à cette fonctionnalité.
        </p>
      </CardContent>
    </Card>
  );
}

/**
 * Hook pour vérifier les permissions avant de faire un appel API
 */
export function usePermissionCheck() {
  const { user, hasPermission, hasAnyPermission, hasAllPermissions, canManageUsers } = usePermissions();

  /**
   * Vérifie si l'utilisateur peut faire un appel API donné
   * Retourne true si autorisé, false sinon
   */
  const canMakeApiCall = (requiredPermission?: bigint, requiredBaseRole?: 'ADMIN' | 'MODERATOR'): boolean => {
    if (!user) return false;

    if (requiredBaseRole) {
      if (user.baseRole === 'ADMIN') return true; 
      if (user.baseRole !== requiredBaseRole) return false;
    }

    if (requiredPermission) {
      return hasPermission(requiredPermission);
    }

    return true;
  };

  return {
    canMakeApiCall,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    canManageUsers,
    user,
  };
}
