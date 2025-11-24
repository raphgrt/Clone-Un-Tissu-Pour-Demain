import { Injectable, NotFoundException, ConflictException, BadRequestException, ForbiddenException, forwardRef, Inject } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { SendFriendRequestDto, UpdateFriendRequestDto } from './dto/friend.dto';
import { FriendRequestStatus } from '../../generated/prisma';
import { UsersService } from '../users/users.service';

@Injectable()
export class FriendsService {
  constructor(
    private prisma: PrismaService,
    @Inject(forwardRef(() => UsersService))
    private usersService: UsersService,
  ) {}

  async sendFriendRequest(senderId: number, dto: SendFriendRequestDto) {
    const { receiverId, message } = dto;

    if (senderId === receiverId) {
      throw new BadRequestException('Vous ne pouvez pas vous envoyer une demande d\'ami à vous-même');
    }

    const receiver = await this.prisma.user.findUnique({
      where: { id: receiverId }
    });

    if (!receiver) {
      throw new NotFoundException('Utilisateur destinataire non trouvé');
    }

    const existingRequest = await this.prisma.friendRequest.findUnique({
      where: {
        senderId_receiverId: {
          senderId,
          receiverId
        }
      }
    });

    if (existingRequest) {
      throw new ConflictException('Une demande d\'ami existe déjà entre ces utilisateurs');
    }

    const existingFriendship = await this.prisma.friendship.findFirst({
      where: {
        OR: [
          { user1Id: senderId, user2Id: receiverId },
          { user1Id: receiverId, user2Id: senderId }
        ]
      }
    });

    if (existingFriendship) {
      throw new ConflictException('Ces utilisateurs sont déjà amis');
    }

    return this.prisma.friendRequest.create({
      data: {
        senderId,
        receiverId,
        message,
        status: FriendRequestStatus.PENDING
      },
      include: {
        sender: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            avatar: true
          }
        },
        receiver: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            avatar: true
          }
        }
      }
    });
  }

  async respondToFriendRequest(requestId: number, userId: number, dto: UpdateFriendRequestDto) {
    const request = await this.prisma.friendRequest.findUnique({
      where: { id: requestId },
      include: {
        sender: true,
        receiver: true
      }
    });

    if (!request) {
      throw new NotFoundException('Demande d\'ami non trouvée');
    }

    if (request.receiverId !== userId) {
      throw new ForbiddenException('Seul le destinataire peut répondre à cette demande');
    }

    const updatedRequest = await this.prisma.friendRequest.update({
      where: { id: requestId },
      data: { status: dto.status },
      include: {
        sender: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            avatar: true
          }
        },
        receiver: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            avatar: true
          }
        }
      }
    });

    if (dto.status === FriendRequestStatus.ACCEPTED) {
      await this.prisma.friendship.create({
        data: {
          user1Id: Math.min(request.senderId, request.receiverId),
          user2Id: Math.max(request.senderId, request.receiverId)
        }
      });
    }

    return updatedRequest;
  }

  async getReceivedFriendRequests(userId: number, status?: FriendRequestStatus) {
    const where: any = { receiverId: userId };
    if (status) {
      where.status = status;
    }

    return this.prisma.friendRequest.findMany({
      where,
      include: {
        sender: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            avatar: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  async getSentFriendRequests(userId: number, status?: FriendRequestStatus) {
    const where: any = { senderId: userId };
    if (status) {
      where.status = status;
    }

    return this.prisma.friendRequest.findMany({
      where,
      include: {
        receiver: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            avatar: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  async getFriends(userId: number) {
    const friendships = await this.prisma.friendship.findMany({
      where: {
        OR: [
          { user1Id: userId },
          { user2Id: userId }
        ]
      },
      include: {
        user1: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            avatar: true,
            bio: true,
            bioVisibility: true
          }
        },
        user2: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            avatar: true,
            bio: true,
            bioVisibility: true
          }
        }
      }
    });

    return friendships.map(friendship => {
      return friendship.user1Id === userId ? friendship.user2 : friendship.user1;
    });
  }

  async removeFriend(userId: number, friendId: number) {
    const friendship = await this.prisma.friendship.findFirst({
      where: {
        OR: [
          { user1Id: userId, user2Id: friendId },
          { user1Id: friendId, user2Id: userId }
        ]
      }
    });

    if (!friendship) {
      throw new BadRequestException('Vous n\'êtes pas ami avec cet utilisateur');
    }

    await this.prisma.friendship.delete({
      where: { id: friendship.id }
    });

    return { message: 'Amitié supprimée avec succès' };
  }

  async areFriends(userId1: number, userId2: number): Promise<boolean> {
    const friendship = await this.prisma.friendship.findFirst({
      where: {
        OR: [
          { user1Id: userId1, user2Id: userId2 },
          { user1Id: userId2, user2Id: userId1 }
        ]
      }
    });

    return !!friendship;
  }
}