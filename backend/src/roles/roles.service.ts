import { Injectable, NotFoundException, ForbiddenException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { Role, UserRole, BaseRole } from '../../generated/prisma';
import { CreateRoleDto, UpdateRoleDto, AssignRoleDto } from './dto/role.dto';
import { Permission, PermissionManager, DEFAULT_PERMISSIONS } from '../common/permissions/permissions.constants';

@Injectable()
export class RolesService {
  constructor(private prisma: PrismaService) {}

  /**
   * Créer un rôle (admin seulement)
   */
  async create(createRoleDto: CreateRoleDto, createdById: number): Promise<Role> {

    const existing = await this.prisma.role.findUnique({
      where: { name: createRoleDto.name },
    });

    if (existing) {
      throw new ConflictException('Un rôle avec ce nom existe déjà');
    }

    let permissions = createRoleDto.permissions || '0';
    if (createRoleDto.permissionNames && createRoleDto.permissionNames.length > 0) {
      permissions = PermissionManager.fromStringArray(createRoleDto.permissionNames);
    }

    let position = createRoleDto.position ?? 0;
    if (createRoleDto.position === undefined) {
      const highestRole = await this.prisma.role.findFirst({
        orderBy: { position: 'desc' },
      });
      position = (highestRole?.position ?? -1) + 1;
    }

    return this.prisma.role.create({
      data: {
        name: createRoleDto.name,
        description: createRoleDto.description,
        color: createRoleDto.color,
        position,
        permissions,
        hoist: createRoleDto.hoist ?? false,
        mentionable: createRoleDto.mentionable ?? false,
        createdById,
      },
      include: {
        _count: {
          select: { userRoles: true },
        },
      },
    });
  }

  /**
   * Lister tous les rôles (triés par position décroissante)
   * Optimisé avec le comptage des utilisateurs
   */
  async findAll(): Promise<Role[]> {
    return this.prisma.role.findMany({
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
  }

  /**
   * Trouver un rôle par ID
   */
  async findOne(id: number): Promise<Role> {
    const role = await this.prisma.role.findUnique({
      where: { id },
      include: {
        userRoles: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                firstName: true,
                lastName: true,
                email: true,
                baseRole: true,
              },
            },
          },
        },
        _count: {
          select: { userRoles: true },
        },
      },
    });

    if (!role || !role.isActive) {
      throw new NotFoundException('Rôle non trouvé');
    }

    return role;
  }

  /**
   * Mettre à jour un rôle
   */
  async update(id: number, updateRoleDto: UpdateRoleDto, userId: number, userBaseRole: BaseRole): Promise<Role> {
    const role = await this.findOne(id);

    const userMaxPosition = await this.getUserMaxPosition(userId);
    if (role.position >= userMaxPosition && userBaseRole !== BaseRole.ADMIN) {
      throw new ForbiddenException('Vous ne pouvez pas modifier un rôle de hiérarchie supérieure ou égale à la vôtre');
    }

    let permissions = updateRoleDto.permissions;
    if (updateRoleDto.permissionNames && updateRoleDto.permissionNames.length > 0) {
      permissions = PermissionManager.fromStringArray(updateRoleDto.permissionNames);
    }

    const updateData: any = {};
    if (updateRoleDto.name !== undefined) updateData.name = updateRoleDto.name;
    if (updateRoleDto.description !== undefined) updateData.description = updateRoleDto.description;
    if (updateRoleDto.color !== undefined) updateData.color = updateRoleDto.color;
    if (updateRoleDto.position !== undefined) updateData.position = updateRoleDto.position;
    if (permissions !== undefined) updateData.permissions = permissions;
    if (updateRoleDto.isActive !== undefined) updateData.isActive = updateRoleDto.isActive;
    if (updateRoleDto.hoist !== undefined) updateData.hoist = updateRoleDto.hoist;
    if (updateRoleDto.mentionable !== undefined) updateData.mentionable = updateRoleDto.mentionable;

    return this.prisma.role.update({
      where: { id },
      data: updateData,
      include: {
        _count: {
          select: { userRoles: true },
        },
      },
    });
  }

  /**
   * Supprimer un rôle (désactiver)
   */
  async remove(id: number, userId: number, userBaseRole: BaseRole): Promise<Role> {
    const role = await this.findOne(id);

    const userMaxPosition = await this.getUserMaxPosition(userId);
    if (role.position >= userMaxPosition && userBaseRole !== BaseRole.ADMIN) {
      throw new ForbiddenException('Vous ne pouvez pas supprimer un rôle de hiérarchie supérieure ou égale à la vôtre');
    }

    if (role.isDefault) {
      throw new ForbiddenException('Le rôle par défaut ne peut pas être supprimé');
    }

    return this.prisma.role.update({
      where: { id },
      data: { isActive: false },
    });
  }

  /**
   * Assigner un rôle à un utilisateur
   */
  async assignRole(assignRoleDto: AssignRoleDto, assignedById: number, assignerBaseRole: BaseRole): Promise<UserRole> {
    const { userId, roleId } = assignRoleDto;

    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('Utilisateur non trouvé');
    }

    const role = await this.prisma.role.findUnique({ where: { id: roleId } });
    if (!role || !role.isActive) {
      throw new NotFoundException('Rôle non trouvé ou inactif');
    }

    const assignerMaxPosition = await this.getUserMaxPosition(assignedById);
    if (role.position >= assignerMaxPosition && assignerBaseRole !== BaseRole.ADMIN) {
      throw new ForbiddenException('Vous ne pouvez pas assigner un rôle de hiérarchie supérieure ou égale à la vôtre');
    }

    const existingAssignment = await this.prisma.userRole.findUnique({
      where: {
        userId_roleId: { userId, roleId },
      },
    });

    if (existingAssignment) {
      throw new BadRequestException('L\'utilisateur possède déjà ce rôle');
    }

    return this.prisma.userRole.create({
      data: {
        userId,
        roleId,
        assignedById,
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            baseRole: true,
          },
        },
        role: true,
      },
    });
  }

  /**
   * Retirer un rôle à un utilisateur
   */
  async removeRole(userId: number, roleId: number, removedById: number, removerBaseRole: BaseRole): Promise<void> {
    const userRole = await this.prisma.userRole.findUnique({
      where: {
        userId_roleId: { userId, roleId },
      },
      include: {
        role: true,
      },
    });

    if (!userRole) {
      throw new NotFoundException('Attribution de rôle non trouvée');
    }

    const removerMaxPosition = await this.getUserMaxPosition(removedById);
    if (userRole.role.position >= removerMaxPosition && removerBaseRole !== BaseRole.ADMIN) {
      throw new ForbiddenException('Vous ne pouvez pas retirer un rôle de hiérarchie supérieure ou égale à la vôtre');
    }

    if (userRole.role.isDefault) {
      throw new ForbiddenException('Le rôle par défaut ne peut pas être retiré');
    }

    await this.prisma.userRole.delete({
      where: {
        userId_roleId: { userId, roleId },
      },
    });
  }

  /**
   * Obtenir tous les rôles d'un utilisateur (triés par position)
   */
  async getUserRoles(userId: number): Promise<Role[]> {
    const userRoles = await this.prisma.userRole.findMany({
      where: { userId },
      include: {
        role: true,
      },
      orderBy: {
        role: {
          position: 'desc',
        },
      },
    });

    return userRoles.map(ur => ur.role);
  }

  /**
   * Calculer les permissions combinées d'un utilisateur
   */
  async getUserPermissions(userId: number): Promise<bigint> {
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

    if (user.baseRole === BaseRole.ADMIN) {
      return Permission.ADMINISTRATOR;
    }


    let combinedPermissions = BigInt(0);
    for (const userRole of user.userRoles) {
      const rolePermissions = BigInt(userRole.role.permissions);
      combinedPermissions = combinedPermissions | rolePermissions;
    }

    return combinedPermissions;
  }

  /**
   * Vérifier si un utilisateur a une permission spécifique
   */
  async hasPermission(userId: number, permission: bigint): Promise<boolean> {
    const userPermissions = await this.getUserPermissions(userId);

    if (PermissionManager.has(userPermissions, Permission.ADMINISTRATOR)) {
      return true;
    }

    return PermissionManager.has(userPermissions, permission);
  }

  /**
   * Obtenir la position maximale des rôles d'un utilisateur
   */
  async getUserMaxPosition(userId: number): Promise<number> {
    const userRoles = await this.getUserRoles(userId);
    if (userRoles.length === 0) {
      return -1;
    }

    return Math.max(...userRoles.map(role => role.position));
  }

  /**
   * Créer ou récupérer le rôle @everyone (rôle par défaut)
   */
  async ensureDefaultRole(): Promise<Role> {
    const existing = await this.prisma.role.findFirst({
      where: { isDefault: true },
    });

    if (existing) {
      return existing;
    }

    return this.prisma.role.create({
      data: {
        name: '@everyone',
        description: 'Rôle par défaut attribué à tous les membres',
        color: '#99AAB5',
        position: 0,
        permissions: DEFAULT_PERMISSIONS.toString(),
        isDefault: true,
        hoist: false,
        mentionable: false,
        createdById: 1, // Admin system
      },
    });
  }
}