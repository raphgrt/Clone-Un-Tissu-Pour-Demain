import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { User, Prisma } from '../../generated/prisma';
import * as bcrypt from 'bcryptjs';
import { CreateUserDto, UpdateUserDto } from './dto/user.dto';
import { FileService } from '../common/services/file.service';
import { PermissionManager, PermissionFlag } from '../common/permissions/permissions.constants';

type UserWithoutPassword = Omit<User, 'password'>;

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findAll(): Promise<UserWithoutPassword[]> {
    const users = await this.prisma.user.findMany({
      select: {
        id: true,
        email: true,
        username: true,
        firstName: true,
        lastName: true,
        baseRole: true,
        isActive: true,
        joinedAt: true,
        updatedAt: true,
        bio: true,
        phone: true,
        avatar: true,
        address: true,
        bioVisibility: true,
        emailVisibility: true,
        phoneVisibility: true,
        avatarVisibility: true,
        addressVisibility: true,
        userRoles: {
          include: {
            role: {
              select: {
                id: true,
                name: true,
                description: true,
                color: true,
                position: true,
                permissions: true,
                isDefault: true,
                hoist: true,
                mentionable: true,
                isActive: true,
              },
            },
          },
        },
      },
      orderBy: {
        joinedAt: 'desc',
      },
    });

    
    return users.map(user => ({
      ...user,
      roles: user.userRoles.map(ur => ur.role),
      userRoles: undefined,
    })) as any;
  }

  async findOne(id: number): Promise<UserWithoutPassword | null> {
    return this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        username: true,
        firstName: true,
        lastName: true,
        baseRole: true,
        isActive: true,
        joinedAt: true,
        updatedAt: true,
        bio: true,
        phone: true,
        avatar: true,
        address: true,
        bioVisibility: true,
        emailVisibility: true,
        phoneVisibility: true,
        avatarVisibility: true,
        addressVisibility: true,
        userRoles: {
          include: {
            role: true,
          },
        },
      },
    });
  }

  async getProfile(
    profileId: number, 
    requesterId?: number,
    friendsService?: any
  ): Promise<any> {
    const user = await this.prisma.user.findUnique({
      where: { id: profileId },
      select: {
        id: true,
        username: true,
        firstName: true,
        lastName: true,
        baseRole: true,
        isActive: true,
        joinedAt: true,
        updatedAt: true,
        bio: true,
        email: true,
        phone: true,
        avatar: true,
        address: true,
        bioVisibility: true,
        emailVisibility: true,
        phoneVisibility: true,
        avatarVisibility: true,
        addressVisibility: true,
        userRoles: {
          include: {
            role: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('Utilisateur non trouvé');
    }

    if (requesterId === profileId) {
      return user;
    }

    let areFriends = false;
    if (requesterId && friendsService) {
      areFriends = await friendsService.areFriends(requesterId, profileId);
    }

    const filteredUser = {
      id: user.id,
      username: user.username,
      firstName: user.firstName,
      lastName: user.lastName,
      baseRole: user.baseRole,
      isActive: user.isActive,
      joinedAt: user.joinedAt,
      updatedAt: user.updatedAt,
      userRoles: user.userRoles,

      bio: this.getVisibleField(user.bio, user.bioVisibility, areFriends, !!requesterId),
      email: this.getVisibleField(user.email, user.emailVisibility, areFriends, !!requesterId),
      phone: this.getVisibleField(user.phone, user.phoneVisibility, areFriends, !!requesterId),
      avatar: this.getVisibleField(user.avatar, user.avatarVisibility, areFriends, !!requesterId),
      address: this.getVisibleField(user.address, user.addressVisibility, areFriends, !!requesterId),
    };

    return filteredUser;
  }

  private getVisibleField(
    value: any,
    visibility: any,
    areFriends: boolean,
    isLoggedIn: boolean
  ): any {
    switch (visibility) {
      case 'PUBLIC':
        return value;
      case 'FRIENDS_ONLY':
        return areFriends ? value : null;
      case 'PRIVATE':
        return null;
      default:
        return isLoggedIn ? value : null;
    }
  }

  async create(createUserDto: CreateUserDto): Promise<UserWithoutPassword> {
    const { email, username, password, ...rest } = createUserDto;

    const existingUserByEmail = await this.prisma.user.findUnique({
      where: { email },
    });
    if (existingUserByEmail) {
      throw new ConflictException('Un utilisateur avec cet email existe déjà');
    }

    const existingUserByUsername = await this.prisma.user.findUnique({
      where: { username },
    });
    if (existingUserByUsername) {
      throw new ConflictException('Un utilisateur avec ce nom d\'utilisateur existe déjà');
    }

    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    return this.prisma.user.create({
      data: {
        email,
        username,
        password: hashedPassword,
        ...rest,
      },
      select: {
        id: true,
        email: true,
        username: true,
        firstName: true,
        lastName: true,
        baseRole: true,
        isActive: true,
        joinedAt: true,
        updatedAt: true,
        bio: true,
        phone: true,
        avatar: true,
        address: true,
        bioVisibility: true,
        emailVisibility: true,
        phoneVisibility: true,
        avatarVisibility: true,
        addressVisibility: true,
        userRoles: {
          include: {
            role: true,
          },
        },
      },
    });
  }

  async updateProfile(
    id: number,
    updateUserDto: UpdateUserDto,
    currentUserId: number,
    currentUserRole: string,
    avatarFile?: Express.Multer.File
  ): Promise<UserWithoutPassword> {

    const existingUser = await this.prisma.user.findUnique({
      where: { id },
    });
    if (!existingUser) {
      throw new NotFoundException('Utilisateur non trouvé');
    }

    const { password, email, username, baseRole, ...rest } = updateUserDto;
    const updateData: any = { ...rest };

    if (avatarFile) {
      const avatarUrl = FileService.getFileUrl(avatarFile.filename, 'avatars');
      updateData.avatar = avatarUrl;
    }

    if (baseRole !== undefined) {
      if (currentUserRole === 'MEMBER') {
        throw new ConflictException('Vous n\'avez pas les permissions pour modifier les rôles');
      } else if (currentUserRole === 'MODERATOR') {
        if (existingUser.baseRole !== 'MEMBER') {
          throw new ConflictException('Vous ne pouvez modifier que les rôles des membres');
        }
        if (baseRole !== 'MEMBER') {
          throw new ConflictException('Vous ne pouvez pas attribuer ce rôle');
        }
      } else if (currentUserRole === 'ADMIN') {
        updateData.baseRole = baseRole;
      }
    }

    if (email && email !== existingUser.email) {
      const existingUserByEmail = await this.prisma.user.findUnique({
        where: { email },
      });
      if (existingUserByEmail) {
        throw new ConflictException('Un utilisateur avec cet email existe déjà');
      }
      updateData.email = email;
    }

    if (username && username !== existingUser.username) {
      const existingUserByUsername = await this.prisma.user.findUnique({
        where: { username },
      });
      if (existingUserByUsername) {
        throw new ConflictException('Un utilisateur avec ce nom d\'utilisateur existe déjà');
      }
      updateData.username = username;
    }

    if (password) {
      const saltRounds = 12;
      updateData.password = await bcrypt.hash(password, saltRounds);
    }

    return this.prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        email: true,
        username: true,
        firstName: true,
        lastName: true,
        baseRole: true,
        isActive: true,
        joinedAt: true,
        updatedAt: true,
        bio: true,
        phone: true,
        avatar: true,
        address: true,
        bioVisibility: true,
        emailVisibility: true,
        phoneVisibility: true,
        avatarVisibility: true,
        addressVisibility: true,
        userRoles: {
          include: {
            role: true,
          },
        },
      },
    });
  }

  async update(id: number, updateUserDto: UpdateUserDto): Promise<UserWithoutPassword> {

    const existingUser = await this.prisma.user.findUnique({
      where: { id },
    });
    if (!existingUser) {
      throw new NotFoundException('Utilisateur non trouvé');
    }

    const { password, email, username, ...rest } = updateUserDto;
    const updateData: any = { ...rest };

    if (email && email !== existingUser.email) {
      const existingUserByEmail = await this.prisma.user.findUnique({
        where: { email },
      });
      if (existingUserByEmail) {
        throw new ConflictException('Un utilisateur avec cet email existe déjà');
      }
      updateData.email = email;
    }

    if (username && username !== existingUser.username) {
      const existingUserByUsername = await this.prisma.user.findUnique({
        where: { username },
      });
      if (existingUserByUsername) {
        throw new ConflictException('Un utilisateur avec ce nom d\'utilisateur existe déjà');
      }
      updateData.username = username;
    }

    if (password) {
      const saltRounds = 12;
      updateData.password = await bcrypt.hash(password, saltRounds);
    }

    return this.prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        email: true,
        username: true,
        firstName: true,
        lastName: true,
        baseRole: true,
        isActive: true,
        joinedAt: true,
        updatedAt: true,
        bio: true,
        phone: true,
        avatar: true,
        address: true,
        bioVisibility: true,
        emailVisibility: true,
        phoneVisibility: true,
        avatarVisibility: true,
        addressVisibility: true,
        userRoles: {
          include: {
            role: true,
          },
        },
      },
    });
  }

  async remove(id: number): Promise<UserWithoutPassword> {

    const existingUser = await this.prisma.user.findUnique({
      where: { id },
    });
    if (!existingUser) {
      throw new NotFoundException('Utilisateur non trouvé');
    }

    return this.prisma.user.delete({
      where: { id },
      select: {
        id: true,
        email: true,
        username: true,
        firstName: true,
        lastName: true,
        baseRole: true,
        isActive: true,
        joinedAt: true,
        updatedAt: true,
        bio: true,
        phone: true,
        avatar: true,
        address: true,
        bioVisibility: true,
        emailVisibility: true,
        phoneVisibility: true,
        avatarVisibility: true,
        addressVisibility: true,
        userRoles: {
          include: {
            role: true,
          },
        },
      },
    });
  }

  async findByEmailWithPassword(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { email },
      include: {
        userRoles: {
          include: {
            role: true,
          },
        },
      },
    });
  }

  async validatePassword(plainPassword: string, hashedPassword: string): Promise<boolean> {
    return bcrypt.compare(plainPassword, hashedPassword);
  }

  /**
   * Calculer toutes les permissions d'un utilisateur basées sur tous ses rôles
   * @param userId ID de l'utilisateur
   * @returns Bitfield des permissions combinées
   */
  async getUserCombinedPermissions(userId: number): Promise<string> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        userRoles: {
          include: {
            role: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('Utilisateur non trouvé');
    }

    const combinedPermissions = user.userRoles.reduce((acc, userRole) => {
      return acc | BigInt(userRole.role.permissions);
    }, 0n);

    return combinedPermissions.toString();
  }

  /**
   * Vérifier si un utilisateur a une permission spécifique
   * @param userId ID de l'utilisateur
   * @param permission Permission à vérifier
   * @returns true si l'utilisateur a la permission
   */
  async hasPermission(userId: number, permission: PermissionFlag): Promise<boolean> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        userRoles: {
          include: {
            role: true,
          },
        },
      },
    });

    if (!user) {
      return false;
    }

    const roles = user.userRoles.map(ur => ({
      permissions: ur.role.permissions,
      position: ur.role.position,
    }));

    return PermissionManager.hasPermission(roles, permission);
  }

  /**
   * Obtenir toutes les permissions actives d'un utilisateur
   * @param userId ID de l'utilisateur
   * @returns Liste des noms de permissions
   */
  async getUserPermissions(userId: number): Promise<string[]> {
    const combinedPermissions = await this.getUserCombinedPermissions(userId);
    return PermissionManager.toStringArray(combinedPermissions);
  }
}
