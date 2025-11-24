import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { RolesService } from './roles.service';
import { PrismaService } from '../database/prisma.service';

describe('RolesService', () => {
  let service: RolesService;
  let prismaService: PrismaService;

  const mockPrismaService = {
    role: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    userRole: {
      findMany: jest.fn(),
      create: jest.fn(),
      delete: jest.fn(),
      findUnique: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RolesService,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    service = module.get<RolesService>(RolesService);
    prismaService = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a new role', async () => {
      const createRoleDto = {
        name: 'ADMIN',
        description: 'Administrator role',
      };

      const expectedRole = {
        id: 1,
        ...createRoleDto,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrismaService.role.findUnique.mockResolvedValue(null);
      mockPrismaService.role.findFirst.mockResolvedValue(null);
      mockPrismaService.role.create.mockResolvedValue(expectedRole);

      const result = await service.create(createRoleDto, 1);

      expect(result).toEqual(expectedRole);
      expect(mockPrismaService.role.create).toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('should return an array of roles', async () => {
      const expectedRoles = [
        { id: 1, name: 'USER', description: 'Regular user' },
        { id: 2, name: 'ADMIN', description: 'Administrator' },
      ];

      mockPrismaService.role.findMany.mockResolvedValue(expectedRoles);

      const result = await service.findAll();

      expect(result).toEqual(expectedRoles);
      expect(mockPrismaService.role.findMany).toHaveBeenCalledWith({
        where: { isActive: true },
        include: {
          _count: {
            select: { userRoles: true },
          },
        },
        orderBy: [
          { position: 'desc' },
          { id: 'asc' },
        ],
      });
    });
  });

  describe('findOne', () => {
    it('should return a role by id', async () => {
      const expectedRole = {
        id: 1,
        name: 'ADMIN',
        description: 'Administrator',
        isActive: true,
      };

      mockPrismaService.role.findUnique.mockResolvedValue(expectedRole);

      const result = await service.findOne(1);

      expect(result).toEqual(expectedRole);
      expect(mockPrismaService.role.findUnique).toHaveBeenCalled();
    });

    it('should throw NotFoundException when role not found', async () => {
      mockPrismaService.role.findUnique.mockResolvedValue(null);

      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update a role', async () => {
      const updateRoleDto = {
        description: 'Updated description',
      };

      const existingRole = {
        id: 1,
        name: 'ADMIN',
        description: 'Old description',
        isActive: true,
        position: 1,
      };

      const expectedRole = {
        id: 1,
        name: 'ADMIN',
        description: 'Updated description',
      };

      mockPrismaService.role.findUnique.mockResolvedValue(existingRole);
      mockPrismaService.role.findMany.mockResolvedValue([{ position: 10 }]);
      mockPrismaService.userRole.findMany.mockResolvedValue([]);
      mockPrismaService.role.update.mockResolvedValue(expectedRole);

      const result = await service.update(1, updateRoleDto, 1, 'ADMIN' as any);

      expect(result).toEqual(expectedRole);
      expect(mockPrismaService.role.update).toHaveBeenCalled();
    });

    it('should throw NotFoundException when role not found', async () => {
      mockPrismaService.role.findUnique.mockResolvedValue(null);

      await expect(service.update(999, {}, 1, 'ADMIN' as any)).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should delete a role', async () => {
      const existingRole = {
        id: 1,
        name: 'CUSTOM',
        isActive: true,
        isDefault: false,
        position: 1,
      };

      mockPrismaService.role.findUnique.mockResolvedValue(existingRole);
      mockPrismaService.role.findMany.mockResolvedValue([{ position: 10 }]);
      mockPrismaService.userRole.findMany.mockResolvedValue([]);
      mockPrismaService.role.update.mockResolvedValue({ ...existingRole, isActive: false });

      await service.remove(1, 1, 'ADMIN' as any);

      expect(mockPrismaService.role.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { isActive: false },
      });
    });

    it('should throw NotFoundException when role not found', async () => {
      mockPrismaService.role.findUnique.mockResolvedValue(null);

      await expect(service.remove(999, 1, 'ADMIN' as any)).rejects.toThrow(NotFoundException);
    });
  });
});
