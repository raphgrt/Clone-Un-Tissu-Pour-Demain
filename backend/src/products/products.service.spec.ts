import { Test, TestingModule } from '@nestjs/testing';
import { ProductsService } from './products.service';
import { PrismaService } from '../database/prisma.service';
import { NotFoundException } from '@nestjs/common';

describe('ProductsService', () => {
  let service: ProductsService;
  let prismaService: PrismaService;

  const mockPrismaService = {
    product: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<ProductsService>(ProductsService);
    prismaService = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a product', async () => {
      const createProductDto = {
        name: 'Test Product',
        description: 'Test Description',
        price: 99.99,
        category: 'HAUT' as any,
        size: 'M',
        condition: 'EXCELLENT' as any,
        color: 'Blue',
      };

      const expectedProduct = { id: 1, ...createProductDto };
      mockPrismaService.product.create.mockResolvedValue(expectedProduct);

      const result = await service.create(createProductDto as any);

      expect(result).toEqual(expectedProduct);
      expect(mockPrismaService.product.create).toHaveBeenCalledTimes(1);
    });
  });

  describe('findAll', () => {
    it('should return an array of products', async () => {
      const expectedProducts = [
        { id: 1, name: 'Product 1' },
        { id: 2, name: 'Product 2' },
      ];
      mockPrismaService.product.findMany.mockResolvedValue(expectedProducts);

      const result = await service.findAll();

      expect(result).toEqual(expectedProducts);
      expect(mockPrismaService.product.findMany).toHaveBeenCalledTimes(1);
    });

    it('should filter products by category', async () => {
      const expectedProducts = [{ id: 1, name: 'Product 1', category: 'Test' }];
      mockPrismaService.product.findMany.mockResolvedValue(expectedProducts);

      const result = await service.findAll({ category: 'Test' });

      expect(result).toEqual(expectedProducts);
      expect(mockPrismaService.product.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ category: 'Test' }),
        }),
      );
    });
  });

  describe('findOne', () => {
    it('should return a product by id', async () => {
      const expectedProduct = { id: 1, name: 'Product 1' };
      mockPrismaService.product.findUnique.mockResolvedValue(expectedProduct);

      const result = await service.findOne(1);

      expect(result).toEqual(expectedProduct);
      expect(mockPrismaService.product.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
      });
    });

    it('should throw NotFoundException if product not found', async () => {
      mockPrismaService.product.findUnique.mockResolvedValue(null);

      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update a product', async () => {
      const existingProduct = { id: 1, name: 'Old Name' };
      const updateDto = { name: 'New Name' };
      const updatedProduct = { ...existingProduct, ...updateDto };

      mockPrismaService.product.findUnique.mockResolvedValue(existingProduct);
      mockPrismaService.product.update.mockResolvedValue(updatedProduct);

      const result = await service.update(1, updateDto);

      expect(result).toEqual(updatedProduct);
      expect(mockPrismaService.product.update).toHaveBeenCalledTimes(1);
    });

    it('should throw NotFoundException if product not found', async () => {
      mockPrismaService.product.findUnique.mockResolvedValue(null);

      await expect(service.update(999, { name: 'New Name' })).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('markAsSold', () => {
    it('should mark a product as sold', async () => {
      const existingProduct = { id: 1, sold: false };
      const soldProduct = { ...existingProduct, sold: true, soldAt: new Date() };

      mockPrismaService.product.findUnique.mockResolvedValue(existingProduct);
      mockPrismaService.product.update.mockResolvedValue(soldProduct);

      const result = await service.markAsSold(1);

      expect(result.sold).toBe(true);
      expect(result.soldAt).toBeDefined();
      expect(mockPrismaService.product.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 1 },
          data: expect.objectContaining({ sold: true }),
        }),
      );
    });
  });

  describe('remove', () => {
    it('should delete a product', async () => {
      const existingProduct = { id: 1, name: 'Product' };

      mockPrismaService.product.findUnique.mockResolvedValue(existingProduct);
      mockPrismaService.product.delete.mockResolvedValue(existingProduct);

      const result = await service.remove(1);

      expect(result).toEqual(existingProduct);
      expect(mockPrismaService.product.delete).toHaveBeenCalledWith({
        where: { id: 1 },
      });
    });

    it('should throw NotFoundException if product not found', async () => {
      mockPrismaService.product.findUnique.mockResolvedValue(null);

      await expect(service.remove(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('getStats', () => {
    it('should return product statistics', async () => {
      mockPrismaService.product.count
        .mockResolvedValueOnce(100) // total
        .mockResolvedValueOnce(80) // available
        .mockResolvedValueOnce(20) // sold
        .mockResolvedValueOnce(10) // featured
        .mockResolvedValueOnce(5) // createdByAssociation
        .mockResolvedValueOnce(3); // restored

      const result = await service.getStats();

      expect(result).toEqual({
        total: 100,
        available: 80,
        sold: 20,
        featured: 10,
        createdByAssociation: 5,
        restored: 3,
      });
      expect(mockPrismaService.product.count).toHaveBeenCalledTimes(6);
    });
  });
});
