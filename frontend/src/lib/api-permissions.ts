import { Permission } from '@/types';

/**
 * Mapping des endpoints API vers les permissions requises
 */
export const API_PERMISSIONS = {
  // Utilisateurs
  'GET /users': Permission.VIEW_MEMBERS,
  'POST /users': Permission.MANAGE_MEMBERS,
  'PATCH /users/:id': undefined, // Chacun peut modifier son propre profil
  'DELETE /users/:id': Permission.MANAGE_MEMBERS,
  
  // Rôles
  'GET /roles': Permission.VIEW_MEMBERS, // Besoin de voir les membres pour voir les rôles
  'POST /roles': Permission.MANAGE_ROLES,
  'PATCH /roles/:id': Permission.MANAGE_ROLES,
  'DELETE /roles/:id': Permission.MANAGE_ROLES,
  'POST /roles/assign': Permission.MANAGE_ROLES,
  'DELETE /roles/assign/:userId/:roleId': Permission.MANAGE_ROLES,
  
  // Événements
  'GET /events': Permission.VIEW_EVENTS,
  'GET /events/:id': Permission.VIEW_EVENTS,
  'POST /events': Permission.CREATE_EVENTS,
  'PATCH /events/:id': Permission.MANAGE_OWN_EVENTS, // Ou MANAGE_EVENTS
  'DELETE /events/:id': Permission.MANAGE_OWN_EVENTS,
  
  // Participations événements
  'POST /events/:id/participate': Permission.JOIN_EVENTS,
  'DELETE /events/:id/participate': Permission.JOIN_EVENTS,
  
  // Forum (à venir)
  'GET /posts': Permission.VIEW_FORUM,
  'POST /posts': Permission.CREATE_POSTS,
  'POST /posts/:id/comments': Permission.CREATE_COMMENTS,
  
  // Amis
  'GET /friends': undefined, // Tout le monde peut voir ses amis
  'POST /friends/request': undefined,
  'POST /friends/accept': undefined,
  'DELETE /friends/:id': undefined,
} as const;

/**
 * Rôles de base requis pour certains endpoints
 */
export const API_BASE_ROLES = {
  'GET /users': ['ADMIN', 'MODERATOR'] as const,
  'POST /users': ['ADMIN', 'MODERATOR'] as const,
  'DELETE /users/:id': ['ADMIN'] as const,
  'POST /roles': ['ADMIN'] as const,
  'PATCH /roles/:id': ['ADMIN'] as const,
  'DELETE /roles/:id': ['ADMIN'] as const,
} as const;

/**
 * Obtenir la permission requise pour un endpoint
 */
export function getRequiredPermission(method: string, path: string): bigint | undefined {
  const key = `${method} ${path}` as keyof typeof API_PERMISSIONS;
  return API_PERMISSIONS[key];
}

/**
 * Obtenir les rôles de base requis pour un endpoint
 */
export function getRequiredBaseRoles(method: string, path: string): readonly string[] | undefined {
  const key = `${method} ${path}` as keyof typeof API_BASE_ROLES;
  return API_BASE_ROLES[key];
}
