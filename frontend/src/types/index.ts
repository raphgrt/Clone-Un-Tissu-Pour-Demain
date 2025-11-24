// Types pour les utilisateurs avec les nouveaux rôles
export interface User {
  id: number;
  email: string;
  username: string;
  firstName: string;
  lastName: string;
  baseRole: 'ADMIN' | 'MODERATOR' | 'MEMBER';
  roles: Role[];
  isActive: boolean;
  joinedAt: string;
  updatedAt: string;
  bio?: string;
  phone?: string;
  avatar?: string;
  address?: string;
  emailVisibility?: 'PUBLIC' | 'FRIENDS_ONLY' | 'PRIVATE';
  phoneVisibility?: 'PUBLIC' | 'FRIENDS_ONLY' | 'PRIVATE';
  addressVisibility?: 'PUBLIC' | 'FRIENDS_ONLY' | 'PRIVATE';
  bioVisibility?: 'PUBLIC' | 'FRIENDS_ONLY' | 'PRIVATE';
  avatarVisibility?: 'PUBLIC' | 'FRIENDS_ONLY' | 'PRIVATE';
}

// Types pour les rôles personnalisés (système Discord)
export interface Role {
  id: number;
  name: string;
  description?: string;
  color?: string;
  position: number;
  permissions: string; // BigInt stocké en string
  isDefault: boolean;
  hoist: boolean;
  mentionable: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  createdById: number;
  userCount?: number;
  _count?: {
    userRoles: number;
  };
}

// Types pour les permissions (bitflags)
export const Permission = {
  ADMINISTRATOR: BigInt(1) << BigInt(0),
  MANAGE_ROLES: BigInt(1) << BigInt(1),
  MANAGE_MEMBERS: BigInt(1) << BigInt(2),
  MANAGE_EVENTS: BigInt(1) << BigInt(3),
  MANAGE_FORUM: BigInt(1) << BigInt(4),
  MANAGE_MESSAGES: BigInt(1) << BigInt(5),
  CREATE_EVENTS: BigInt(1) << BigInt(6),
  CREATE_POSTS: BigInt(1) << BigInt(7),
  MANAGE_OWN_EVENTS: BigInt(1) << BigInt(8),
  VIEW_PRIVATE_EVENTS: BigInt(1) << BigInt(9),
  VIEW_MEMBERS: BigInt(1) << BigInt(10),
  VIEW_EVENTS: BigInt(1) << BigInt(11),
  VIEW_FORUM: BigInt(1) << BigInt(12),
  JOIN_EVENTS: BigInt(1) << BigInt(13),
  CREATE_COMMENTS: BigInt(1) << BigInt(14),
  SEND_MESSAGES: BigInt(1) << BigInt(15),
  MENTION_EVERYONE: BigInt(1) << BigInt(16),
  CHANGE_NICKNAME: BigInt(1) << BigInt(17),
  USE_EXTERNAL_EMOJIS: BigInt(1) << BigInt(18),
  MANAGE_NICKNAMES: BigInt(1) << BigInt(19),
  MANAGE_WEBHOOKS: BigInt(1) << BigInt(20),
  VIEW_NEW_MEMBERS: BigInt(1) << BigInt(21),
  MANAGE_SHOP: BigInt(1) << BigInt(22),
  VIEW_SHOP_ORDERS: BigInt(1) << BigInt(23),
  CREATE_PRODUCTS: BigInt(1) << BigInt(24),
} as const;

export type PermissionFlag = bigint;

// Noms lisibles des permissions pour l'UI
export const PermissionNames: Record<string, { name: string; description: string; category: string }> = {
  ADMINISTRATOR: { name: 'Administrateur', description: 'Tous les privilèges', category: 'Général' },
  MANAGE_ROLES: { name: 'Gérer les rôles', description: 'Créer, modifier et supprimer des rôles', category: 'Général' },
  MANAGE_MEMBERS: { name: 'Gérer les membres', description: 'Gérer les membres de l\'association', category: 'Général' },
  MANAGE_EVENTS: { name: 'Gérer les événements', description: 'Gérer tous les événements', category: 'Événements' },
  MANAGE_FORUM: { name: 'Gérer le forum', description: 'Modérer le forum et les discussions', category: 'Forum' },
  MANAGE_MESSAGES: { name: 'Gérer les messages', description: 'Supprimer et épingler des messages', category: 'Forum' },
  CREATE_EVENTS: { name: 'Créer des événements', description: 'Créer de nouveaux événements', category: 'Événements' },
  CREATE_POSTS: { name: 'Créer des posts', description: 'Créer des posts sur le forum', category: 'Forum' },
  MANAGE_OWN_EVENTS: { name: 'Gérer ses événements', description: 'Gérer ses propres événements', category: 'Événements' },
  VIEW_PRIVATE_EVENTS: { name: 'Voir les événements privés', description: 'Voir les événements non publics', category: 'Événements' },
  VIEW_MEMBERS: { name: 'Voir les membres', description: 'Voir la liste des membres', category: 'Général' },
  VIEW_EVENTS: { name: 'Voir les événements', description: 'Voir les événements publics', category: 'Événements' },
  VIEW_FORUM: { name: 'Voir le forum', description: 'Accéder au forum', category: 'Forum' },
  JOIN_EVENTS: { name: 'Rejoindre des événements', description: 'S\'inscrire aux événements', category: 'Événements' },
  CREATE_COMMENTS: { name: 'Créer des commentaires', description: 'Commenter les posts', category: 'Forum' },
  SEND_MESSAGES: { name: 'Envoyer des messages', description: 'Envoyer des messages', category: 'Forum' },
  MENTION_EVERYONE: { name: 'Mentionner @everyone', description: 'Utiliser @everyone et @here', category: 'Forum' },
  CHANGE_NICKNAME: { name: 'Changer son pseudo', description: 'Modifier son propre pseudo', category: 'Général' },
  USE_EXTERNAL_EMOJIS: { name: 'Utiliser des émojis externes', description: 'Utiliser des émojis personnalisés', category: 'Forum' },
  MANAGE_NICKNAMES: { name: 'Gérer les pseudos', description: 'Modifier les pseudos des autres', category: 'Général' },
  MANAGE_WEBHOOKS: { name: 'Gérer les webhooks', description: 'Créer et gérer les webhooks', category: 'Général' },
  VIEW_NEW_MEMBERS: { name: 'Voir les nouveaux membres', description: 'Accéder à la liste des nouveaux membres', category: 'Général' },
  MANAGE_SHOP: { name: 'Gérer la boutique', description: 'Créer, modifier et supprimer des produits', category: 'Boutique' },
  VIEW_SHOP_ORDERS: { name: 'Voir les commandes', description: 'Accéder et gérer les commandes de la boutique', category: 'Boutique' },
  CREATE_PRODUCTS: { name: 'Créer des produits', description: 'Ajouter de nouveaux produits à la boutique', category: 'Boutique' },
};

// Utilitaires pour les permissions
export class PermissionUtils {
  static has(permissions: string | bigint, permission: PermissionFlag): boolean {
    const perms = typeof permissions === 'string' ? BigInt(permissions) : permissions;
    if ((perms & Permission.ADMINISTRATOR) === Permission.ADMINISTRATOR) {
      return true;
    }
    return (perms & permission) === permission;
  }

  static getActivePermissions(permissions: string | bigint): string[] {
    const perms = typeof permissions === 'string' ? BigInt(permissions) : permissions;
    const active: string[] = [];

    if (this.has(perms, Permission.ADMINISTRATOR)) {
      return Object.keys(Permission);
    }

    for (const [key, value] of Object.entries(Permission)) {
      if ((perms & value) === value) {
        active.push(key);
      }
    }

    return active;
  }

  static combine(...permissions: PermissionFlag[]): string {
    return permissions.reduce((acc, perm) => acc | perm, BigInt(0)).toString();
  }
}

// Types pour l'attribution de rôles
export interface UserRole {
  id: number;
  user: Pick<User, 'id' | 'username' | 'firstName' | 'lastName'>;
  role: Role;
  assignedAt: string;
  assignedBy?: Pick<User, 'id' | 'username'>;
}

// Types pour l'authentification
export interface AuthResponse {
  access_token: string;
  user: User;
}

// Types pour les formulaires
export interface CreateRoleData {
  name: string;
  description?: string;
  color?: string;
  position?: number;
  permissions?: string; // BigInt en string
  permissionNames?: string[]; // Liste des noms de permissions
  hoist?: boolean;
  mentionable?: boolean;
}

export interface UpdateRoleData {
  name?: string;
  description?: string;
  color?: string;
  position?: number;
  permissions?: string;
  permissionNames?: string[];
  isActive?: boolean;
  hoist?: boolean;
  mentionable?: boolean;
}

export interface AssignRoleData {
  userId: number;
  roleId: number;
}

// Types pour les événements
export interface Event {
  id: number;
  title: string;
  description?: string;
  startDate: string;
  endDate?: string;
  location?: string;
  maxParticipants?: number;
  isPublic: boolean;
  isMandatory: boolean;
  createdAt: string;
  updatedAt: string;
  organizer: {
    id: number;
    username: string;
    firstName: string;
    lastName: string;
  };
  organizerId: number;
  participants?: EventParticipation[];
  _count?: {
    participants: number;
  };
}

export interface EventParticipation {
  id: number;
  status: ParticipationStatus;
  joinedAt: string;
  user: {
    id: number;
    username: string;
    firstName: string;
    lastName: string;
  };
  userId: number;
  event?: Event;
  eventId: number;
}

export enum ParticipationStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  DECLINED = 'DECLINED',
  ATTENDED = 'ATTENDED'
}

export interface CreateEventData {
  title: string;
  description?: string;
  startDate: string;
  endDate?: string;
  location?: string;
  maxParticipants?: number;
  isPublic?: boolean;
  isMandatory?: boolean;
}

export interface UpdateEventData {
  title?: string;
  description?: string;
  startDate?: string;
  endDate?: string;
  location?: string;
  maxParticipants?: number;
  isPublic?: boolean;
  isMandatory?: boolean;
}