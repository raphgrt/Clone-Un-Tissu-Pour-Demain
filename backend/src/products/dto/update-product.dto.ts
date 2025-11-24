import { IsBoolean, IsOptional, IsDateString } from 'class-validator';
import { CreateProductDto } from './create-product.dto';

export class UpdateProductDto {
  @IsOptional()
  name?: string;

  @IsOptional()
  description?: string;

  @IsOptional()
  price?: number;

  @IsOptional()
  image?: string;

  @IsOptional()
  images?: string[];

  @IsOptional()
  category?: string;

  @IsOptional()
  size?: string;

  @IsOptional()
  brand?: string;

  @IsOptional()
  condition?: string;

  @IsOptional()
  color?: string;

  @IsOptional()
  material?: string;

  @IsOptional()
  @IsBoolean()
  featured?: boolean;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsBoolean()
  isCreatedByAssociation?: boolean;

  @IsOptional()
  @IsBoolean()
  isRestored?: boolean;

  @IsOptional()
  materialOrigin?: string;

  @IsOptional()
  originalCondition?: string;

  @IsOptional()
  restorationNotes?: string;

  @IsOptional()
  creatorName?: string;

  // Champs de vente
  @IsOptional()
  @IsBoolean()
  sold?: boolean;

  @IsOptional()
  @IsDateString()
  soldAt?: string;
}
