import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
  ParseIntPipe,
} from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductDto, UpdateProductDto } from './dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../common/guards/permissions.guard';
import { RequirePermissions } from '../common/permissions/permissions.decorator';
import { Permission } from '../common/permissions/permissions.constants';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  /**
   * Récupérer tous les produits publics (accessible sans authentification)
   */
  @Get('public')
  findPublic(
    @Query('category') category?: string,
    @Query('featured') featured?: string,
    @Query('includeSold') includeSold?: string,
    @Query('isCreatedByAssociation') isCreatedByAssociation?: string,
    @Query('isRestored') isRestored?: string,
  ) {
    return this.productsService.findPublic({
      category,
      featured: featured === 'true',
      includeSold: includeSold === 'true',
      isCreatedByAssociation: isCreatedByAssociation === 'true',
      isRestored: isRestored === 'true',
    });
  }

  /**
   * Récupérer un produit par ID (public)
   */
  @Get('public/:id')
  findOnePublic(@Param('id', ParseIntPipe) id: number) {
    return this.productsService.findOne(id);
  }

  /**
   * Créer un nouveau produit (MANAGE_SHOP ou CREATE_PRODUCTS)
   */
  @Post()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions(Permission.MANAGE_SHOP, Permission.CREATE_PRODUCTS)
  create(@Body() createProductDto: CreateProductDto) {
    return this.productsService.create(createProductDto);
  }

  /**
   * Récupérer tous les produits (avec tous les filtres) - Admin
   */
  @Get()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions(Permission.MANAGE_SHOP)
  findAll(
    @Query('category') category?: string,
    @Query('featured') featured?: string,
    @Query('sold') sold?: string,
    @Query('isActive') isActive?: string,
    @Query('isCreatedByAssociation') isCreatedByAssociation?: string,
    @Query('isRestored') isRestored?: string,
  ) {
    return this.productsService.findAll({
      category,
      featured: featured === 'true',
      sold: sold === 'true',
      isActive: isActive === 'true',
      isCreatedByAssociation: isCreatedByAssociation === 'true',
      isRestored: isRestored === 'true',
    });
  }

  /**
   * Obtenir les statistiques des produits
   */
  @Get('stats')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions(Permission.MANAGE_SHOP)
  getStats() {
    return this.productsService.getStats();
  }

  /**
   * Récupérer un produit par ID (admin)
   */
  @Get(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions(Permission.MANAGE_SHOP)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.productsService.findOne(id);
  }

  /**
   * Mettre à jour un produit
   */
  @Patch(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions(Permission.MANAGE_SHOP)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateProductDto: UpdateProductDto,
  ) {
    return this.productsService.update(id, updateProductDto);
  }

  /**
   * Marquer un produit comme vendu
   */
  @Patch(':id/sold')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions(Permission.MANAGE_SHOP)
  markAsSold(@Param('id', ParseIntPipe) id: number) {
    return this.productsService.markAsSold(id);
  }

  /**
   * Supprimer un produit
   */
  @Delete(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions(Permission.MANAGE_SHOP)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.productsService.remove(id);
  }
}
