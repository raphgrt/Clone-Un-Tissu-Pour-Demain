import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { CreateProductDto, UpdateProductDto } from './dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Convertir les Decimal en number
   */
  private convertDecimalToNumber(product: any): any {
    if (!product) return product;
    if (Array.isArray(product)) {
      return product.map(p => this.convertDecimalToNumber(p));
    }
    return {
      ...product,
      price: product.price ? Number(product.price) : product.price,
    };
  }

  /**
   * Créer un nouveau produit
   */
  async create(createProductDto: CreateProductDto) {
    const data: any = {
      name: createProductDto.name,
      description: createProductDto.description,
      price: createProductDto.price,
      image: createProductDto.image,
      images: createProductDto.images || [],
      category: createProductDto.category,
      size: createProductDto.size,
      brand: createProductDto.brand,
      condition: createProductDto.condition,
      color: createProductDto.color,
      material: createProductDto.material,
      featured: createProductDto.featured ?? false,
      isActive: createProductDto.isActive ?? true,
      isCreatedByAssociation: createProductDto.isCreatedByAssociation ?? false,
      isRestored: createProductDto.isRestored ?? false,
      materialOrigin: createProductDto.materialOrigin,
      originalCondition: createProductDto.originalCondition,
      restorationNotes: createProductDto.restorationNotes,
      creatorName: createProductDto.creatorName,
    };

    const product = await this.prisma.product.create({
      data,
    });

    return this.convertDecimalToNumber(product);
  }

  /**
   * Récupérer tous les produits avec filtres
   */
  async findAll(filters?: {
    category?: string;
    featured?: boolean;
    sold?: boolean;
    isActive?: boolean;
    isCreatedByAssociation?: boolean;
    isRestored?: boolean;
  }) {
    const where: any = {
      ...(filters?.category && { category: filters.category }),
      ...(filters?.featured !== undefined && { featured: filters.featured }),
      ...(filters?.sold !== undefined && { sold: filters.sold }),
      ...(filters?.isActive !== undefined && { isActive: filters.isActive }),
      ...(filters?.isCreatedByAssociation !== undefined && {
        isCreatedByAssociation: filters.isCreatedByAssociation,
      }),
      ...(filters?.isRestored !== undefined && {
        isRestored: filters.isRestored,
      }),
    };

    const products = await this.prisma.product.findMany({
      where,
      orderBy: [
        { featured: 'desc' },
        { createdAt: 'desc' },
      ],
    });

    return this.convertDecimalToNumber(products);
  }

  /**
   * Récupérer les produits publics (actifs et non vendus par défaut)
   */
  async findPublic(filters?: {
    category?: string;
    featured?: boolean;
    includeSold?: boolean;
    isCreatedByAssociation?: boolean;
    isRestored?: boolean;
  }) {
    const where: any = {
      isActive: true,
      ...(filters?.includeSold !== true && { sold: false }),
      ...(filters?.category && { category: filters.category }),
      ...(filters?.featured !== undefined && { featured: filters.featured }),
      ...(filters?.isCreatedByAssociation !== undefined && {
        isCreatedByAssociation: filters.isCreatedByAssociation,
      }),
      ...(filters?.isRestored !== undefined && {
        isRestored: filters.isRestored,
      }),
    };

    const products = await this.prisma.product.findMany({
      where,
      orderBy: [
        { featured: 'desc' },
        { createdAt: 'desc' },
      ],
    });

    return this.convertDecimalToNumber(products);
  }

  /**
   * Récupérer un produit par ID
   */
  async findOne(id: number) {
    const product = await this.prisma.product.findUnique({
      where: { id },
    });

    if (!product) {
      throw new NotFoundException(`Produit #${id} non trouvé`);
    }

    return this.convertDecimalToNumber(product);
  }

  /**
   * Mettre à jour un produit
   */
  async update(id: number, updateProductDto: UpdateProductDto) {
    await this.findOne(id);

    const data: any = {};

    // Mettre à jour uniquement les champs fournis
    if (updateProductDto.name !== undefined) data.name = updateProductDto.name;
    if (updateProductDto.description !== undefined) data.description = updateProductDto.description;
    if (updateProductDto.price !== undefined) data.price = updateProductDto.price;
    if (updateProductDto.image !== undefined) data.image = updateProductDto.image;
    if (updateProductDto.images !== undefined) data.images = updateProductDto.images;
    if (updateProductDto.category !== undefined) data.category = updateProductDto.category;
    if (updateProductDto.size !== undefined) data.size = updateProductDto.size;
    if (updateProductDto.brand !== undefined) data.brand = updateProductDto.brand;
    if (updateProductDto.condition !== undefined) data.condition = updateProductDto.condition;
    if (updateProductDto.color !== undefined) data.color = updateProductDto.color;
    if (updateProductDto.material !== undefined) data.material = updateProductDto.material;
    if (updateProductDto.featured !== undefined) data.featured = updateProductDto.featured;
    if (updateProductDto.isActive !== undefined) data.isActive = updateProductDto.isActive;
    if (updateProductDto.isCreatedByAssociation !== undefined)
      data.isCreatedByAssociation = updateProductDto.isCreatedByAssociation;
    if (updateProductDto.isRestored !== undefined) data.isRestored = updateProductDto.isRestored;
    if (updateProductDto.materialOrigin !== undefined)
      data.materialOrigin = updateProductDto.materialOrigin;
    if (updateProductDto.originalCondition !== undefined)
      data.originalCondition = updateProductDto.originalCondition;
    if (updateProductDto.restorationNotes !== undefined)
      data.restorationNotes = updateProductDto.restorationNotes;
    if (updateProductDto.creatorName !== undefined) data.creatorName = updateProductDto.creatorName;

    // Gestion du statut vendu
    if (updateProductDto.sold !== undefined) {
      data.sold = updateProductDto.sold;
      if (updateProductDto.sold && !updateProductDto.soldAt) {
        data.soldAt = new Date();
      }
    }
    if (updateProductDto.soldAt !== undefined) data.soldAt = new Date(updateProductDto.soldAt);

    const updatedProduct = await this.prisma.product.update({
      where: { id },
      data,
    });

    return this.convertDecimalToNumber(updatedProduct);
  }

  /**
   * Marquer un produit comme vendu
   */
  async markAsSold(id: number) {
    await this.findOne(id);

    const product = await this.prisma.product.update({
      where: { id },
      data: {
        sold: true,
        soldAt: new Date(),
      },
    });

    return this.convertDecimalToNumber(product);
  }

  /**
   * Supprimer un produit
   */
  async remove(id: number) {
    await this.findOne(id);

    return this.prisma.product.delete({
      where: { id },
    });
  }

  /**
   * Obtenir les statistiques des produits
   */
  async getStats() {
    const [
      total,
      available,
      sold,
      featured,
      createdByAssociation,
      restored,
    ] = await Promise.all([
      this.prisma.product.count(),
      this.prisma.product.count({ where: { sold: false, isActive: true } }),
      this.prisma.product.count({ where: { sold: true } }),
      this.prisma.product.count({ where: { featured: true, sold: false } }),
      this.prisma.product.count({ where: { isCreatedByAssociation: true } }),
      this.prisma.product.count({ where: { isRestored: true } }),
    ]);

    return {
      total,
      available,
      sold,
      featured,
      createdByAssociation,
      restored,
    };
  }
}
