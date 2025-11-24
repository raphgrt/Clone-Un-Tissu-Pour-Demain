/**
 * Utilitaires pour gérer les URLs des fichiers uploadés
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

/**
 * Construit l'URL complète pour un avatar
 * @param avatarPath - Le chemin de l'avatar (peut être relatif ou absolu)
 * @returns L'URL complète ou undefined si pas d'avatar
 */
export function getAvatarUrl(avatarPath: string | null | undefined): string | undefined {
  if (!avatarPath) return undefined;
  
  // Si c'est déjà une URL complète, la retourner telle quelle
  if (avatarPath.startsWith('http://') || avatarPath.startsWith('https://')) {
    return avatarPath;
  }
  
  // Sinon, construire l'URL avec le backend
  return `${API_URL}${avatarPath}`;
}

/**
 * Construit l'URL complète pour n'importe quel fichier uploadé
 * @param filePath - Le chemin du fichier (peut être relatif ou absolu)
 * @returns L'URL complète ou undefined si pas de fichier
 */
export function getFileUrl(filePath: string | null | undefined): string | undefined {
  if (!filePath) return undefined;
  
  // Si c'est déjà une URL complète, la retourner telle quelle
  if (filePath.startsWith('http://') || filePath.startsWith('https://')) {
    return filePath;
  }
  
  // Sinon, construire l'URL avec le backend
  return `${API_URL}${filePath}`;
}
