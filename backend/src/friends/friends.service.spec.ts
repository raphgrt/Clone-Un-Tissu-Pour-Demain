import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, ConflictException } from '@nestjs/common';
import { FriendsService } from './friends.service';
import { PrismaService } from '../database/prisma.service';
import { UsersService } from '../users/users.service';

describe('FriendsService', () => {
  let service: FriendsService;
  let prismaService: PrismaService;

  const mockPrismaService = {
    friendship: {
      create: jest.fn(),
      findMany: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    friendRequest: {
      create: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      findMany: jest.fn(),
    },
    user: {
      findUnique: jest.fn(),
    },
  };

  const mockUsersService = {
    findByEmail: jest.fn(),
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FriendsService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: UsersService, useValue: mockUsersService },
      ],
    }).compile();

    service = module.get<FriendsService>(FriendsService);
    prismaService = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('sendFriendRequest', () => {
    it('should create a friend request', async () => {
      const senderId = 1;
      const receiverId = 2;
      const dto = { receiverId, message: 'Hello' };

      mockPrismaService.user.findUnique.mockResolvedValue({ id: receiverId });
      mockPrismaService.friendRequest.findUnique.mockResolvedValue(null);
      mockPrismaService.friendship.findFirst.mockResolvedValue(null);
      mockPrismaService.friendRequest.create.mockResolvedValue({
        id: 1,
        senderId,
        receiverId,
        status: 'PENDING',
      });

      const result = await service.sendFriendRequest(senderId, dto);

      expect(result.status).toBe('PENDING');
      expect(mockPrismaService.friendRequest.create).toHaveBeenCalled();
    });

    it('should throw NotFoundException when addressee not found', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(null);

      await expect(service.sendFriendRequest(1, { receiverId: 999 })).rejects.toThrow(NotFoundException);
    });

    it('should throw ConflictException when friendship already exists', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue({ id: 2 });
      mockPrismaService.friendRequest.findUnique.mockResolvedValue(null);
      mockPrismaService.friendship.findFirst.mockResolvedValue({ id: 1 });

      await expect(service.sendFriendRequest(1, { receiverId: 2 })).rejects.toThrow(ConflictException);
    });
  });

  describe('respondToFriendRequest', () => {
    it('should accept a friend request', async () => {
      const requestId = 1;
      const userId = 2;

      mockPrismaService.friendRequest.findUnique.mockResolvedValue({
        id: requestId,
        senderId: 1,
        receiverId: userId,
        status: 'PENDING',
      });
      mockPrismaService.friendRequest.update.mockResolvedValue({
        id: requestId,
        status: 'ACCEPTED',
      });
      mockPrismaService.friendship.create.mockResolvedValue({
        id: 1,
        user1Id: 1,
        user2Id: 2,
      });

      const result = await service.respondToFriendRequest(requestId, userId, { status: 'ACCEPTED' });

      expect(result.status).toBe('ACCEPTED');
      expect(mockPrismaService.friendRequest.update).toHaveBeenCalled();
    });

    it('should throw NotFoundException when friendship not found', async () => {
      mockPrismaService.friendRequest.findUnique.mockResolvedValue(null);

      await expect(service.respondToFriendRequest(999, 2, { status: 'ACCEPTED' })).rejects.toThrow(NotFoundException);
    });
  });

  describe('getFriends', () => {
    it('should return list of friends', async () => {
      const userId = 1;
      const mockFriendships = [
        {
          id: 1,
          user1Id: 1,
          user2Id: 2,
          user1: {
            id: 1,
            username: 'user1',
            firstName: 'User',
            lastName: 'One',
            avatar: null,
            bio: null,
            bioVisibility: 'PUBLIC',
          },
          user2: {
            id: 2,
            username: 'user2',
            firstName: 'User',
            lastName: 'Two',
            avatar: null,
            bio: null,
            bioVisibility: 'PUBLIC',
          },
        },
      ];

      const expectedFriends = [
        {
          id: 2,
          username: 'user2',
          firstName: 'User',
          lastName: 'Two',
          avatar: null,
          bio: null,
          bioVisibility: 'PUBLIC',
        },
      ];

      mockPrismaService.friendship.findMany.mockResolvedValue(mockFriendships);

      const result = await service.getFriends(userId);

      expect(result).toEqual(expectedFriends);
      expect(mockPrismaService.friendship.findMany).toHaveBeenCalled();
    });
  });

  describe('removeFriend', () => {
    it('should delete a friendship', async () => {
      mockPrismaService.friendship.findFirst.mockResolvedValue({ id: 1 });
      mockPrismaService.friendship.delete.mockResolvedValue({ id: 1 });

      await service.removeFriend(1, 2);

      expect(mockPrismaService.friendship.delete).toHaveBeenCalledWith({
        where: { id: 1 },
      });
    });

    it('should throw BadRequestException when friendship not found', async () => {
      mockPrismaService.friendship.findFirst.mockResolvedValue(null);

      await expect(service.removeFriend(1, 999)).rejects.toThrow();
    });
  });
});
