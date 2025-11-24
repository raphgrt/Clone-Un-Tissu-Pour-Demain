/**
 * Système de permissions inspiré de Discord
 * Utilise des bitflags pour une gestion efficace des permissions
 */

export const Permission = {
  // Permissions administratives
  ADMINISTRATOR: 1n << 0n, // 1 - Accès total, bypass toutes les permissions
  MANAGE_ROLES: 1n << 1n, // 2 - Gérer les rôles et permissions
  MANAGE_MEMBERS: 1n << 2n, // 4 - Gérer les membres (kick, ban, etc.)

  // Permissions de gestion
  MANAGE_EVENTS: 1n << 3n, // 8 - Créer, modifier, supprimer tous les événements
  MANAGE_FORUM: 1n << 4n, // 16 - Gérer les posts et commentaires du forum
  MANAGE_MESSAGES: 1n << 5n, // 32 - Gérer les messages

  // Permissions de visualisation
  VIEW_MEMBERS: 1n << 6n, // 64 - Voir la liste des membres
  VIEW_EVENTS: 1n << 7n, // 128 - Voir les événements
  VIEW_FORUM: 1n << 8n, // 256 - Voir le forum
  VIEW_PRIVATE_EVENTS: 1n << 9n, // 512 - Voir les événements privés
  VIEW_NEW_MEMBERS: 1n << 21n, // 2097152 - Voir les nouveaux membres

  // Permissions de création
  CREATE_EVENTS: 1n << 10n, // 1024 - Créer des événements
  CREATE_POSTS: 1n << 11n, // 2048 - Créer des posts sur le forum
  CREATE_COMMENTS: 1n << 12n, // 4096 - Créer des commentaires

  // Permissions d'événements
  JOIN_EVENTS: 1n << 13n, // 8192 - S'inscrire aux événements
  MANAGE_OWN_EVENTS: 1n << 14n, // 16384 - Gérer ses propres événements

  // Permissions de messagerie
  SEND_MESSAGES: 1n << 15n, // 32768 - Envoyer des messages
  MENTION_EVERYONE: 1n << 16n, // 65536 - Mentionner @everyone

  // Permissions de profil
  CHANGE_NICKNAME: 1n << 17n, // 131072 - Changer son pseudo
  MANAGE_NICKNAMES: 1n << 18n, // 262144 - Changer les pseudos des autres

  // Permissions spéciales
  VIEW_ANALYTICS: 1n << 19n, // 524288 - Voir les statistiques
  MANAGE_WEBHOOKS: 1n << 20n, // 1048576 - Gérer les webhooks

  // Permissions boutique
  MANAGE_SHOP: 1n << 22n, // 4194304 - Gérer les produits de la boutique
  VIEW_SHOP_ORDERS: 1n << 23n, // 8388608 - Voir et gérer les commandes
  CREATE_PRODUCTS: 1n << 24n, // 16777216 - Créer des produits
} as const;

export type PermissionFlag = typeof Permission[keyof typeof Permission];

/**
 * Permissions par défaut pour le rôle @everyone
 */
export const DEFAULT_PERMISSIONS =
  Permission.VIEW_MEMBERS |
  Permission.VIEW_EVENTS |
  Permission.VIEW_FORUM |
  Permission.JOIN_EVENTS |
  Permission.CREATE_COMMENTS |
  Permission.SEND_MESSAGES |
  Permission.CHANGE_NICKNAME;

/**
 * Permissions pour un modérateur
 */
export const MODERATOR_PERMISSIONS =
  DEFAULT_PERMISSIONS |
  Permission.MANAGE_EVENTS |
  Permission.MANAGE_FORUM |
  Permission.MANAGE_MESSAGES |
  Permission.CREATE_EVENTS |
  Permission.CREATE_POSTS |
  Permission.VIEW_PRIVATE_EVENTS |
  Permission.MANAGE_OWN_EVENTS |
  Permission.MENTION_EVERYONE;

/**
 * Permissions pour un administrateur (toutes les permissions)
 */
export const ADMIN_PERMISSIONS = Permission.ADMINISTRATOR;

/**
 * Classe utilitaire pour gérer les permissions
 */
export class PermissionManager {
  /**
   * Vérifie si un bitfield contient une permission
   */
  static has(permissions: bigint | string, permission: PermissionFlag): boolean {
    const perms = typeof permissions === 'string' ? BigInt(permissions) : permissions;

    if ((perms & Permission.ADMINISTRATOR) === Permission.ADMINISTRATOR) {
      return true;
    }

    return (perms & permission) === permission;
  }

  /**
   * Ajoute une permission à un bitfield
   */
  static add(permissions: bigint | string, permission: PermissionFlag): string {
    const perms = typeof permissions === 'string' ? BigInt(permissions) : permissions;
    return (perms | permission).toString();
  }

  /**
   * Retire une permission d'un bitfield
   */
  static remove(permissions: bigint | string, permission: PermissionFlag): string {
    const perms = typeof permissions === 'string' ? BigInt(permissions) : permissions;
    return (perms & ~BigInt(permission)).toString();
  }

  /**
   * Combine plusieurs permissions
   */
  static combine(...permissions: PermissionFlag[]): string {
    return permissions.reduce((acc, perm) => acc | perm, 0n).toString();
  }

  /**
   * Vérifie si un utilisateur a une permission à travers ses rôles
   * @param userRoles Les rôles de l'utilisateur (triés par position décroissante)
   * @param permission La permission à vérifier
   */
  static hasPermission(
    userRoles: Array<{ permissions: string; position: number }>,
    permission: PermissionFlag,
  ): boolean {
    // Trier les rôles par position (le plus élevé d'abord)
    const sortedRoles = [...userRoles].sort((a, b) => b.position - a.position);

    // Combiner toutes les permissions des rôles
    const combinedPermissions = sortedRoles.reduce((acc, role) => {
      return acc | BigInt(role.permissions);
    }, 0n);

    return this.has(combinedPermissions, permission);
  }

  /**
   * Retourne la liste de toutes les permissions actives
   */
  static getActivePermissions(permissions: bigint | string): PermissionFlag[] {
    const perms = typeof permissions === 'string' ? BigInt(permissions) : permissions;
    const active: PermissionFlag[] = [];

    if (this.has(perms, Permission.ADMINISTRATOR)) {
      return Object.values(Permission).filter(p => typeof p === 'bigint') as PermissionFlag[];
    }

    for (const [key, value] of Object.entries(Permission)) {
      if (typeof value === 'bigint' && this.has(perms, value)) {
        active.push(value);
      }
    }

    return active;
  }

  /**
   * Convertit un bitfield en liste de noms de permissions
   */
  static toStringArray(permissions: bigint | string): string[] {
    const perms = typeof permissions === 'string' ? BigInt(permissions) : permissions;
    const names: string[] = [];

    for (const [key, value] of Object.entries(Permission)) {
      if (typeof value === 'bigint' && this.has(perms, value)) {
        names.push(key);
      }
    }

    return names;
  }

  /**
   * Convertit une liste de noms de permissions en bitfield
   */
  static fromStringArray(permissionNames: string[]): string {
    let combined = 0n;

    for (const name of permissionNames) {
      const permission = Permission[name as keyof typeof Permission];
      if (typeof permission === 'bigint') {
        combined |= permission;
      }
    }
    return combined.toString();
  }
}

/**
 * Métadonnées des permissions pour l'interface utilisateur
 */
export const PERMISSION_METADATA: Record<string, { name: string; description: string; category: string }> = {
  ADMINISTRATOR: {
    name: 'Administrateur',
    description: 'Accès complet à toutes les fonctionnalités',
    category: 'Administration',
  },
  MANAGE_ROLES: {
    name: 'Gérer les rôles',
    description: 'Créer, modifier et supprimer des rôles',
    category: 'Administration',
  },
  MANAGE_MEMBERS: {
    name: 'Gérer les membres',
    description: 'Gérer les membres de l\'association',
    category: 'Administration',
  },
  MANAGE_EVENTS: {
    name: 'Gérer les événements',
    description: 'Créer, modifier et supprimer tous les événements',
    category: 'Événements',
  },
  MANAGE_FORUM: {
    name: 'Gérer le forum',
    description: 'Modérer les posts et commentaires',
    category: 'Forum',
  },
  MANAGE_MESSAGES: {
    name: 'Gérer les messages',
    description: 'Supprimer et modérer les messages',
    category: 'Messagerie',
  },
  VIEW_MEMBERS: {
    name: 'Voir les membres',
    description: 'Accéder à la liste des membres',
    category: 'Général',
  },
  VIEW_EVENTS: {
    name: 'Voir les événements',
    description: 'Voir les événements publics',
    category: 'Événements',
  },
  VIEW_FORUM: {
    name: 'Voir le forum',
    description: 'Accéder au forum',
    category: 'Forum',
  },
  VIEW_PRIVATE_EVENTS: {
    name: 'Voir les événements privés',
    description: 'Accéder aux événements privés',
    category: 'Événements',
  },
  VIEW_NEW_MEMBERS: {
    name: 'Voir les nouveaux membres',
    description: 'Accéder à la liste des nouveaux membres',
    category: 'Général',
  },
  CREATE_EVENTS: {
    name: 'Créer des événements',
    description: 'Créer de nouveaux événements',
    category: 'Événements',
  },
  CREATE_POSTS: {
    name: 'Créer des posts',
    description: 'Créer des posts sur le forum',
    category: 'Forum',
  },
  CREATE_COMMENTS: {
    name: 'Créer des commentaires',
    description: 'Commenter les posts et événements',
    category: 'Général',
  },
  JOIN_EVENTS: {
    name: 'Rejoindre les événements',
    description: 'S\'inscrire aux événements',
    category: 'Événements',
  },
  MANAGE_OWN_EVENTS: {
    name: 'Gérer ses événements',
    description: 'Modifier et supprimer ses propres événements',
    category: 'Événements',
  },
  SEND_MESSAGES: {
    name: 'Envoyer des messages',
    description: 'Envoyer des messages aux autres membres',
    category: 'Messagerie',
  },
  MENTION_EVERYONE: {
    name: 'Mentionner @everyone',
    description: 'Mentionner tous les membres',
    category: 'Messagerie',
  },
  CHANGE_NICKNAME: {
    name: 'Changer son pseudo',
    description: 'Modifier son propre surnom',
    category: 'Général',
  },
  MANAGE_NICKNAMES: {
    name: 'Gérer les pseudos',
    description: 'Modifier les surnoms des autres membres',
    category: 'Administration',
  },
  VIEW_ANALYTICS: {
    name: 'Voir les statistiques',
    description: 'Accéder aux analyses et statistiques',
    category: 'Administration',
  },
  MANAGE_WEBHOOKS: {
    name: 'Gérer les webhooks',
    description: 'Configurer les webhooks et intégrations',
    category: 'Administration',
  },
  MANAGE_SHOP: {
    name: 'Gérer la boutique',
    description: 'Créer, modifier et supprimer des produits',
    category: 'Boutique',
  },
  VIEW_SHOP_ORDERS: {
    name: 'Voir les commandes',
    description: 'Accéder et gérer les commandes de la boutique',
    category: 'Boutique',
  },
  CREATE_PRODUCTS: {
    name: 'Créer des produits',
    description: 'Ajouter de nouveaux produits à la boutique',
    category: 'Boutique',
  },
};
