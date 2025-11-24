import { IsString, IsOptional, IsDateString, IsBoolean, IsInt, Min, MaxLength } from 'class-validator';

export class CreateEventDto {
  @IsString({ message: 'Le titre doit être une chaîne de caractères' })
  @MaxLength(200, { message: 'Le titre ne peut pas dépasser 200 caractères' })
  title: string;

  @IsOptional()
  @IsString({ message: 'La description doit être une chaîne de caractères' })
  @MaxLength(2000, { message: 'La description ne peut pas dépasser 2000 caractères' })
  description?: string;

  @IsDateString({}, { message: 'La date de début doit être une date valide' })
  startDate: string;

  @IsOptional()
  @IsDateString({}, { message: 'La date de fin doit être une date valide' })
  endDate?: string;

  @IsOptional()
  @IsString({ message: 'Le lieu doit être une chaîne de caractères' })
  @MaxLength(300, { message: 'Le lieu ne peut pas dépasser 300 caractères' })
  location?: string;

  @IsOptional()
  @IsInt({ message: 'Le nombre maximum de participants doit être un entier' })
  @Min(1, { message: 'Le nombre maximum de participants doit être au moins 1' })
  maxParticipants?: number;

  @IsOptional()
  @IsBoolean({ message: 'isPublic doit être un booléen' })
  isPublic?: boolean;

  @IsOptional()
  @IsBoolean({ message: 'isMandatory doit être un booléen' })
  isMandatory?: boolean;
}

export class UpdateEventDto {
  @IsOptional()
  @IsString({ message: 'Le titre doit être une chaîne de caractères' })
  @MaxLength(200, { message: 'Le titre ne peut pas dépasser 200 caractères' })
  title?: string;

  @IsOptional()
  @IsString({ message: 'La description doit être une chaîne de caractères' })
  @MaxLength(2000, { message: 'La description ne peut pas dépasser 2000 caractères' })
  description?: string;

  @IsOptional()
  @IsDateString({}, { message: 'La date de début doit être une date valide' })
  startDate?: string;

  @IsOptional()
  @IsDateString({}, { message: 'La date de fin doit être une date valide' })
  endDate?: string;

  @IsOptional()
  @IsString({ message: 'Le lieu doit être une chaîne de caractères' })
  @MaxLength(300, { message: 'Le lieu ne peut pas dépasser 300 caractères' })
  location?: string;

  @IsOptional()
  @IsInt({ message: 'Le nombre maximum de participants doit être un entier' })
  @Min(1, { message: 'Le nombre maximum de participants doit être au moins 1' })
  maxParticipants?: number;

  @IsOptional()
  @IsBoolean({ message: 'isPublic doit être un booléen' })
  isPublic?: boolean;

  @IsOptional()
  @IsBoolean({ message: 'isMandatory doit être un booléen' })
  isMandatory?: boolean;
}
