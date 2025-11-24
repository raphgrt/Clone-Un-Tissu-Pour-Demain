import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, ForbiddenException } from '@nestjs/common';
import { EventsService } from './events.service';
import { PrismaService } from '../database/prisma.service';

describe('EventsService', () => {
  let service: EventsService;
  let prismaService: PrismaService;

  const mockPrismaService = {
    event: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    eventParticipation: {
      create: jest.fn(),
      findFirst: jest.fn(),
      delete: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EventsService,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    service = module.get<EventsService>(EventsService);
    prismaService = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a new event', async () => {
      const createEventDto = {
        title: 'Test Event',
        description: 'Test Description',
        startDate: '2025-12-31T00:00:00.000Z',
        location: 'Test Location',
        maxParticipants: 10,
      };

      const expectedEvent = {
        id: 1,
        title: 'Test Event',
        description: 'Test Description',
        startDate: new Date('2025-12-31'),
        location: 'Test Location',
        maxParticipants: 10,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrismaService.event.create.mockResolvedValue(expectedEvent);

      const result = await service.create(createEventDto, 1);

      expect(result).toEqual(expectedEvent);
      expect(mockPrismaService.event.create).toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('should return an array of events', async () => {
      const expectedEvents = [
        { id: 1, title: 'Event 1', date: new Date() },
        { id: 2, title: 'Event 2', date: new Date() },
      ];

      mockPrismaService.event.findMany.mockResolvedValue(expectedEvents);

      const result = await service.findAll();

      expect(result).toEqual(expectedEvents);
      expect(mockPrismaService.event.findMany).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should return an event by id', async () => {
      const expectedEvent = {
        id: 1,
        title: 'Test Event',
        date: new Date(),
      };

      mockPrismaService.event.findUnique.mockResolvedValue(expectedEvent);

      const result = await service.findOne(1);

      expect(result).toEqual(expectedEvent);
      expect(mockPrismaService.event.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
        include: {
          organizer: {
            select: {
              id: true,
              username: true,
              firstName: true,
              lastName: true,
            },
          },
          participants: {
            include: {
              user: {
                select: {
                  id: true,
                  username: true,
                  firstName: true,
                  lastName: true,
                },
              },
            },
          },
        },
      });
    });

    it('should throw NotFoundException when event not found', async () => {
      mockPrismaService.event.findUnique.mockResolvedValue(null);

      const result = await service.findOne(999);
      expect(result).toBeNull();
    });
  });

  describe('update', () => {
    it('should update an event', async () => {
      const updateEventDto = {
        title: 'Updated Event',
      };

      const expectedEvent = {
        id: 1,
        title: 'Updated Event',
        date: new Date(),
      };

      mockPrismaService.event.findUnique.mockResolvedValue({ id: 1 });
      mockPrismaService.event.update.mockResolvedValue(expectedEvent);

      const result = await service.update(1, updateEventDto, 1, 'ADMIN');

      expect(result).toEqual(expectedEvent);
      expect(mockPrismaService.event.update).toHaveBeenCalled();
    });

    it('should throw NotFoundException when event not found', async () => {
      mockPrismaService.event.findUnique.mockResolvedValue(null);

      await expect(service.update(999, {}, 1, 'ADMIN')).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should delete an event', async () => {
      mockPrismaService.event.findUnique.mockResolvedValue({ id: 1, organizerId: 1 });
      mockPrismaService.event.delete.mockResolvedValue({ id: 1 });

      await service.remove(1, 1, 'ADMIN');

      expect(mockPrismaService.event.delete).toHaveBeenCalledWith({
        where: { id: 1 },
        include: {
          organizer: {
            select: {
              id: true,
              username: true,
              firstName: true,
              lastName: true,
            },
          },
          participants: {
            include: {
              user: {
                select: {
                  id: true,
                  username: true,
                  firstName: true,
                  lastName: true,
                },
              },
            },
          },
        },
      });
    });

    it('should throw NotFoundException when event not found', async () => {
      mockPrismaService.event.findUnique.mockResolvedValue(null);

      await expect(service.remove(999, 1, 'ADMIN')).rejects.toThrow(NotFoundException);
    });
  });
});
