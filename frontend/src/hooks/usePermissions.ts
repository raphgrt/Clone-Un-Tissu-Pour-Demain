'use client';

import { useAuth } from './useAuth';
import { Permission, PermissionUtils } from '@/types';

/**
 * Hook pour vérifier les permissions de l'utilisateur
 * Combine les permissions du rôle de base et de tous les rôles personnalisés
 */
export function usePermissions() {
  const { user } = useAuth();

  /**
   * Calculer toutes les permissions de l'utilisateur en combinant tous ses rôles
   */
  const getCombinedPermissions = (): bigint => {
    if (!user) return BigInt(0);

    // Combiner toutes les permissions des rôles personnalisés
    const customPermissions = user.roles.reduce((acc, role) => {
      return acc | BigInt(role.permissions);
    }, BigInt(0));

    return customPermissions;
  };

  /**
   * Vérifier si l'utilisateur a une permission spécifique
   */
  const hasPermission = (permission: bigint): boolean => {
    if (!user) return false;

    // Les admins ont toutes les permissions
    if (user.baseRole === 'ADMIN') return true;

    const combined = getCombinedPermissions();
    
    // Vérifier si ADMINISTRATOR est présent (bypass toutes les permissions)
    if (PermissionUtils.has(combined, Permission.ADMINISTRATOR)) {
      return true;
    }

    return PermissionUtils.has(combined, permission);
  };

  /**
   * Vérifier si l'utilisateur a AU MOINS UNE des permissions fournies
   */
  const hasAnyPermission = (...permissions: bigint[]): boolean => {
    return permissions.some(perm => hasPermission(perm));
  };

  /**
   * Vérifier si l'utilisateur a TOUTES les permissions fournies
   */
  const hasAllPermissions = (...permissions: bigint[]): boolean => {
    return permissions.every(perm => hasPermission(perm));
  };

  /**
   * Vérifier si l'utilisateur peut gérer les utilisateurs
   */
  const canManageUsers = (): boolean => {
    if (!user) return false;
    return user.baseRole === 'ADMIN' || user.baseRole === 'MODERATOR';
  };

  /**
   * Vérifier si l'utilisateur peut gérer les rôles
   */
  const canManageRoles = (): boolean => {
    if (!user) return false;
    return user.baseRole === 'ADMIN' || hasPermission(Permission.MANAGE_ROLES);
  };

  /**
   * Vérifier si l'utilisateur peut voir les membres
   */
  const canViewMembers = (): boolean => {
    if (!user) return false;
    return user.baseRole === 'ADMIN' || 
           user.baseRole === 'MODERATOR' || 
           hasPermission(Permission.VIEW_MEMBERS);
  };

  /**
   * Vérifier si l'utilisateur peut voir les événements
   */
  const canViewEvents = (): boolean => {
    if (!user) return false;
    return hasPermission(Permission.VIEW_EVENTS);
  };

  /**
   * Vérifier si l'utilisateur peut créer des événements
   */
  const canCreateEvents = (): boolean => {
    if (!user) return false;
    return hasPermission(Permission.CREATE_EVENTS);
  };

  /**
   * Vérifier si l'utilisateur peut gérer les événements
   */
  const canManageEvents = (): boolean => {
    if (!user) return false;
    return hasPermission(Permission.MANAGE_EVENTS);
  };

  /**
   * Vérifier si l'utilisateur peut gérer la boutique
   */
  const canManageShop = (): boolean => {
    if (!user) return false;
    return hasPermission(Permission.MANAGE_SHOP);
  };

  /**
   * Vérifier si l'utilisateur peut voir les commandes
   */
  const canViewShopOrders = (): boolean => {
    if (!user) return false;
    return hasPermission(Permission.VIEW_SHOP_ORDERS);
  };

  /**
   * Vérifier si l'utilisateur peut créer des produits
   */
  const canCreateProducts = (): boolean => {
    if (!user) return false;
    return hasPermission(Permission.CREATE_PRODUCTS);
  };

  /**
   * Obtenir toutes les permissions actives de l'utilisateur
   */
  const getActivePermissions = (): string[] => {
    if (!user) return [];
    
    const combined = getCombinedPermissions();
    return PermissionUtils.getActivePermissions(combined);
  };

  return {
    user,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    canManageUsers,
    canManageRoles,
    canViewMembers,
    canViewEvents,
    canCreateEvents,
    canManageEvents,
    canManageShop,
    canViewShopOrders,
    canCreateProducts,
    getActivePermissions,
    getCombinedPermissions,
  };
}
