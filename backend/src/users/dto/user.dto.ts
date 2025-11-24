import { IsEmail, IsString, MinLength, MaxLength, IsOptional, IsEnum, IsBoolean, IsUrl } from 'class-validator';
import { BaseRole, Visibility } from '../../../generated/prisma';

export class CreateUserDto {
  @IsEmail({}, { message: 'L\'email doit être valide' })
  email: string;

  @IsString({ message: 'Le nom d\'utilisateur doit être une chaîne de caractères' })
  @MinLength(3, { message: 'Le nom d\'utilisateur doit contenir au moins 3 caractères' })
  @MaxLength(20, { message: 'Le nom d\'utilisateur ne peut pas dépasser 20 caractères' })
  username: string;

  @IsString({ message: 'Le prénom doit être une chaîne de caractères' })
  @MinLength(2, { message: 'Le prénom doit contenir au moins 2 caractères' })
  @MaxLength(50, { message: 'Le prénom ne peut pas dépasser 50 caractères' })
  firstName: string;

  @IsString({ message: 'Le nom doit être une chaîne de caractères' })
  @MinLength(2, { message: 'Le nom doit contenir au moins 2 caractères' })
  @MaxLength(50, { message: 'Le nom ne peut pas dépasser 50 caractères' })
  lastName: string;

  @IsString({ message: 'Le mot de passe doit être une chaîne de caractères' })
  @MinLength(8, { message: 'Le mot de passe doit contenir au moins 8 caractères' })
  @MaxLength(100, { message: 'Le mot de passe ne peut pas dépasser 100 caractères' })
  password: string;

  @IsOptional()
  @IsEnum(BaseRole, { message: 'Le rôle doit être ADMIN, MODERATOR ou MEMBER' })
  baseRole?: BaseRole;

  @IsOptional()
  @IsBoolean({ message: 'isActive doit être un booléen' })
  isActive?: boolean;
}

export class UpdateUserDto {
  @IsOptional()
  @IsEmail({}, { message: 'L\'email doit être valide' })
  email?: string;

  @IsOptional()
  @IsString({ message: 'Le nom d\'utilisateur doit être une chaîne de caractères' })
  @MinLength(3, { message: 'Le nom d\'utilisateur doit contenir au moins 3 caractères' })
  @MaxLength(20, { message: 'Le nom d\'utilisateur ne peut pas dépasser 20 caractères' })
  username?: string;

  @IsOptional()
  @IsString({ message: 'Le prénom doit être une chaîne de caractères' })
  @MinLength(2, { message: 'Le prénom doit contenir au moins 2 caractères' })
  @MaxLength(50, { message: 'Le prénom ne peut pas dépasser 50 caractères' })
  firstName?: string;

  @IsOptional()
  @IsString({ message: 'Le nom doit être une chaîne de caractères' })
  @MinLength(2, { message: 'Le nom doit contenir au moins 2 caractères' })
  @MaxLength(50, { message: 'Le nom ne peut pas dépasser 50 caractères' })
  lastName?: string;

  @IsOptional()
  @IsString({ message: 'Le mot de passe doit être une chaîne de caractères' })
  @MinLength(8, { message: 'Le mot de passe doit contenir au moins 8 caractères' })
  @MaxLength(100, { message: 'Le mot de passe ne peut pas dépasser 100 caractères' })
  password?: string;

  @IsOptional()
  @IsEnum(BaseRole, { message: 'Le rôle doit être ADMIN, MODERATOR ou MEMBER' })
  baseRole?: BaseRole;

  @IsOptional()
  @IsBoolean({ message: 'isActive doit être un booléen' })
  isActive?: boolean;

  // Nouveaux champs de profil
  @IsOptional()
  @IsString({ message: 'La bio doit être une chaîne de caractères' })
  @MaxLength(500, { message: 'La bio ne peut pas dépasser 500 caractères' })
  bio?: string;

  @IsOptional()
  @IsString({ message: 'Le téléphone doit être une chaîne de caractères' })
  @MaxLength(20, { message: 'Le téléphone ne peut pas dépasser 20 caractères' })
  phone?: string;

  @IsOptional()
  @IsUrl({}, { message: 'L\'avatar doit être une URL valide' })
  avatar?: string;

  @IsOptional()
  @IsString({ message: 'L\'adresse doit être une chaîne de caractères' })
  @MaxLength(200, { message: 'L\'adresse ne peut pas dépasser 200 caractères' })
  address?: string;

  // Paramètres de confidentialité
  @IsOptional()
  @IsEnum(Visibility, { message: 'La visibilité de la bio doit être PUBLIC, FRIENDS_ONLY ou PRIVATE' })
  bioVisibility?: Visibility;

  @IsOptional()
  @IsEnum(Visibility, { message: 'La visibilité de l\'email doit être PUBLIC, FRIENDS_ONLY ou PRIVATE' })
  emailVisibility?: Visibility;

  @IsOptional()
  @IsEnum(Visibility, { message: 'La visibilité du téléphone doit être PUBLIC, FRIENDS_ONLY ou PRIVATE' })
  phoneVisibility?: Visibility;

  @IsOptional()
  @IsEnum(Visibility, { message: 'La visibilité de l\'avatar doit être PUBLIC, FRIENDS_ONLY ou PRIVATE' })
  avatarVisibility?: Visibility;

  @IsOptional()
  @IsEnum(Visibility, { message: 'La visibilité de l\'adresse doit être PUBLIC, FRIENDS_ONLY ou PRIVATE' })
  addressVisibility?: Visibility;
}
