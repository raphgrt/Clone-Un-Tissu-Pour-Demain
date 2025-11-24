import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { PrismaService } from '../database/prisma.service';

describe('OrdersService', () => {
  let service: OrdersService;
  let prismaService: PrismaService;

  const mockPrismaService = {
    order: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    product: {
      findMany: jest.fn(),
      update: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrdersService,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    service = module.get<OrdersService>(OrdersService);
    prismaService = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a new order', async () => {
      const createOrderDto = {
        buyerName: 'John Doe',
        buyerEmail: 'john@example.com',
        phone: '1234567890',
        shippingAddress: '123 Main St',
        shippingCity: 'Paris',
        shippingZip: '75001',
        items: [
          {
            productId: 1,
            quantity: 1,
            price: 100,
          },
        ],
      };

      const product = {
        id: 1,
        name: 'Test Product',
        price: 100,
        sold: false,
      };

      const expectedOrder = {
        id: 1,
        orderNumber: 'CMD-202511-0001',
        buyerName: 'John Doe',
        buyerEmail: 'john@example.com',
        status: 'PENDING',
        totalAmount: 100,
        items: [
          {
            productId: 1,
            quantity: 1,
            price: 100,
          },
        ],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrismaService.product.findMany.mockResolvedValue([product]);
      mockPrismaService.order.create.mockResolvedValue(expectedOrder);

      const result = await service.create(createOrderDto);

      expect(result.orderNumber).toBeDefined();
      expect(result.totalAmount).toBe(100);
      expect(mockPrismaService.order.create).toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('should return an array of orders', async () => {
      const expectedOrders = [
        { id: 1, productId: 1, buyerId: 2, status: 'PENDING' },
        { id: 2, productId: 2, buyerId: 3, status: 'COMPLETED' },
      ];

      mockPrismaService.order.findMany.mockResolvedValue(expectedOrders);

      const result = await service.findAll();

      expect(result).toEqual(expectedOrders);
      expect(mockPrismaService.order.findMany).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should return an order by id', async () => {
      const expectedOrder = {
        id: 1,
        productId: 1,
        buyerId: 2,
        status: 'PENDING',
      };

      mockPrismaService.order.findUnique.mockResolvedValue(expectedOrder);

      const result = await service.findOne(1);

      expect(result).toEqual(expectedOrder);
      expect(mockPrismaService.order.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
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
    });

    it('should throw NotFoundException when order not found', async () => {
      mockPrismaService.order.findUnique.mockResolvedValue(null);

      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update order status', async () => {
      const updateStatusDto = {
        status: 'PAID' as any,
      };

      const expectedOrder = {
        id: 1,
        status: 'PAID',
      };

      mockPrismaService.order.findUnique.mockResolvedValue({ id: 1, items: [] });
      mockPrismaService.order.update.mockResolvedValue(expectedOrder);

      const result = await service.updateStatus(1, updateStatusDto);

      expect(result.status).toBe('PAID');
      expect(mockPrismaService.order.update).toHaveBeenCalled();
    });

    it('should throw NotFoundException when order not found', async () => {
      mockPrismaService.order.findUnique.mockResolvedValue(null);

      await expect(service.updateStatus(999, { status: 'PAID' as any })).rejects.toThrow(NotFoundException);
    });
  });

  describe('cancel', () => {
    it('should cancel an order', async () => {
      mockPrismaService.order.findUnique.mockResolvedValue({ 
        id: 1, 
        status: 'PENDING',
        items: [],
      });
      mockPrismaService.order.update.mockResolvedValue({ id: 1, status: 'CANCELLED' });

      await service.cancel(1);

      expect(mockPrismaService.order.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { status: 'CANCELLED' },
        include: {
          items: {
            include: {
              product: true,
            },
          },
        },
      });
    });

    it('should throw NotFoundException when order not found', async () => {
      mockPrismaService.order.findUnique.mockResolvedValue(null);

      await expect(service.cancel(999)).rejects.toThrow(NotFoundException);
    });
  });
});
