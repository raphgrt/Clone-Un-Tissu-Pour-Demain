import { IsString, IsNotEmpty, IsNumber, IsBoolean, IsOptional, IsEnum, Min } from 'class-validator';
import { Transform } from 'class-transformer';

export enum ProductCategory {
  HAUT = 'HAUT',
  BAS = 'BAS',
  ROBE = 'ROBE',
  ACCESSOIRE = 'ACCESSOIRE',
  CHAUSSURE = 'CHAUSSURE',
  AUTRE = 'AUTRE',
}

export enum ProductCondition {
  NEUF = 'NEUF',
  EXCELLENT = 'EXCELLENT',
  TRES_BON = 'TRES_BON',
  BON = 'BON',
}

export class CreateProductDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsNumber()
  @Min(0)
  @Transform(({ value }) => parseFloat(value))
  price: number;

  @IsOptional()
  @IsString()
  image?: string;

  @IsOptional()
  @IsString({ each: true })
  images?: string[];

  @IsEnum(ProductCategory)
  category: ProductCategory;

  @IsString()
  @IsNotEmpty()
  size: string;

  @IsOptional()
  @IsString()
  brand?: string;

  @IsEnum(ProductCondition)
  condition: ProductCondition;

  @IsString()
  @IsNotEmpty()
  color: string;

  @IsOptional()
  @IsString()
  material?: string;

  @IsOptional()
  @IsBoolean()
  featured?: boolean;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  // Champs spécifiques aux créations de l'association
  @IsOptional()
  @IsBoolean()
  isCreatedByAssociation?: boolean;

  @IsOptional()
  @IsBoolean()
  isRestored?: boolean;

  @IsOptional()
  @IsString()
  materialOrigin?: string;

  @IsOptional()
  @IsString()
  originalCondition?: string;

  @IsOptional()
  @IsString()
  restorationNotes?: string;

  @IsOptional()
  @IsString()
  creatorName?: string;
}
