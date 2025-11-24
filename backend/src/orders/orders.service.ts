import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { CreateOrderDto, UpdateOrderStatusDto, OrderStatus } from './dto';

@Injectable()
export class OrdersService {
  constructor(private prisma: PrismaService) {}

  /**
   * Convertir les Decimal en number
   */
  private convertDecimalToNumber(order: any): any {
    if (!order) return order;

    return {
      ...order,
      totalAmount: order.totalAmount ? Number(order.totalAmount) : order.totalAmount,
      items: order.items?.map((item: any) => ({
        ...item,
        price: item.price ? Number(item.price) : item.price,
        product: item.product ? {
          ...item.product,
          price: item.product.price ? Number(item.product.price) : item.product.price,
        } : item.product,
      })),
    };
  }

  /**
   * Générer un numéro de commande unique
   */
  private generateOrderNumber(): string {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const random = Math.floor(Math.random() * 9999)
      .toString()
      .padStart(4, '0');
    return `CMD-${year}${month}-${random}`;
  }

  /**
   * Créer une nouvelle commande
   */
  async create(createOrderDto: CreateOrderDto, userId?: number) {

    const productIds = createOrderDto.items.map((item) => item.productId);
    const products = await this.prisma.product.findMany({
      where: {
        id: { in: productIds },
      },
    });

    if (products.length !== productIds.length) {
      throw new BadRequestException('Certains produits sont introuvables');
    }


    const soldProduct = products.find((p) => p.sold);
    if (soldProduct) {
      throw new BadRequestException(
        `Le produit "${soldProduct.name}" n'est plus disponible`,
      );
    }


    const totalAmount = createOrderDto.items.reduce((sum, item) => {
      return sum + item.price * item.quantity;
    }, 0);


    const orderNumber = this.generateOrderNumber();

    const order = await this.prisma.order.create({
      data: {
        orderNumber,
        buyerName: createOrderDto.buyerName,
        buyerEmail: createOrderDto.buyerEmail,
        phone: createOrderDto.phone,
        shippingAddress: createOrderDto.shippingAddress,
        shippingCity: createOrderDto.shippingCity,
        shippingZip: createOrderDto.shippingZip,
        shippingCountry: createOrderDto.shippingCountry || 'France',
        notes: createOrderDto.notes,
        totalAmount,
        buyerId: userId,
        status: 'PENDING',
        items: {
          create: createOrderDto.items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            price: item.price,
          })),
        },
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });


    return {
      ...order,
      totalAmount: Number(order.totalAmount),
      items: order.items.map(item => ({
        ...item,
        price: Number(item.price),
      })),
    };
  }

  /**
   * Récupérer toutes les commandes (admin)
   */
  async findAll(filters?: {
    status?: string;
    buyerId?: number;
  }) {
    const where: any = {};

    if (filters?.status) {
      where.status = filters.status;
    }

    if (filters?.buyerId) {
      where.buyerId = filters.buyerId;
    }

    const orders = await this.prisma.order.findMany({
      where,
      include: {
        items: {
          include: {
            product: true,
          },
        },
        buyer: {
          select: {
            id: true,
            email: true,
            username: true,
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return orders.map(order => this.convertDecimalToNumber(order));
  }

  /**
   * Récupérer une commande par ID
   */
  async findOne(id: number) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            product: true,
          },
        },
        buyer: {
          select: {
            id: true,
            email: true,
            username: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    if (!order) {
      throw new NotFoundException(`Commande #${id} non trouvée`);
    }

    return this.convertDecimalToNumber(order);
  }

  /**
   * Récupérer une commande par numéro
   */
  async findByOrderNumber(orderNumber: string) {
    const order = await this.prisma.order.findUnique({
      where: { orderNumber },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    if (!order) {
      throw new NotFoundException(`Commande ${orderNumber} non trouvée`);
    }

    return this.convertDecimalToNumber(order);
  }

  /**
   * Récupérer les commandes d'un utilisateur
   */
  async findUserOrders(userId: number) {
    const orders = await this.prisma.order.findMany({
      where: { buyerId: userId },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return orders.map(order => this.convertDecimalToNumber(order));
  }

  /**
   * Mettre à jour le statut d'une commande
   */
  async updateStatus(id: number, updateStatusDto: UpdateOrderStatusDto) {
    await this.findOne(id);

    const updateData: any = {
      status: updateStatusDto.status,
    };


    const now = new Date();
    switch (updateStatusDto.status) {
      case OrderStatus.PAID:
        updateData.paidAt = now;

        const order = await this.prisma.order.findUnique({
          where: { id },
          include: { items: true },
        });
        if (order) {
          await Promise.all(
            order.items.map((item) =>
              this.prisma.product.update({
                where: { id: item.productId },
                data: { sold: true, soldAt: now },
              }),
            ),
          );
        }
        break;
      case OrderStatus.SHIPPED:
        updateData.shippedAt = now;
        break;
      case OrderStatus.DELIVERED:
        updateData.deliveredAt = now;
        break;
    }

    return this.convertDecimalToNumber(
      await this.prisma.order.update({
        where: { id },
        data: updateData,
        include: {
          items: {
            include: {
              product: true,
            },
          },
        },
      }),
    );
  }

  /**
   * Annuler une commande
   */
  async cancel(id: number) {
    const order = await this.findOne(id);

    if (order.status === OrderStatus.DELIVERED) {
      throw new BadRequestException('Impossible d\'annuler une commande déjà livrée');
    }
    if (order.status === OrderStatus.PAID || order.status === OrderStatus.PROCESSING) {
      await Promise.all(
        order.items.map((item) =>
          this.prisma.product.update({
            where: { id: item.productId },
            data: { sold: false, soldAt: null },
          }),
        ),
      );
    }

    return this.prisma.order.update({
      where: { id },
      data: { status: OrderStatus.CANCELLED },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });
  }

  /**
   * Obtenir les statistiques des commandes
   */
  async getStats() {
    const [
      total,
      pending,
      paid,
      processing,
      shipped,
      delivered,
      cancelled,
    ] = await Promise.all([
      this.prisma.order.count(),
      this.prisma.order.count({ where: { status: OrderStatus.PENDING } }),
      this.prisma.order.count({ where: { status: OrderStatus.PAID } }),
      this.prisma.order.count({ where: { status: OrderStatus.PROCESSING } }),
      this.prisma.order.count({ where: { status: OrderStatus.SHIPPED } }),
      this.prisma.order.count({ where: { status: OrderStatus.DELIVERED } }),
      this.prisma.order.count({ where: { status: OrderStatus.CANCELLED } }),
    ]);


    const orders = await this.prisma.order.findMany({
      where: {
        status: {
          notIn: [OrderStatus.CANCELLED, OrderStatus.REFUNDED, OrderStatus.PENDING],
        },
      },
      select: {
        totalAmount: true,
      },
    });

    const totalRevenue = orders.reduce(
      (sum, order) => sum + Number(order.totalAmount),
      0,
    );

    return {
      total,
      pending,
      paid,
      processing,
      shipped,
      delivered,
      cancelled,
      totalRevenue,
    };
  }
}
