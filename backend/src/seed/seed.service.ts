import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import * as bcrypt from 'bcryptjs';
import {
  Permission,
  DEFAULT_PERMISSIONS,
  MODERATOR_PERMISSIONS,
  PermissionManager
} from '../common/permissions/permissions.constants';

@Injectable()
export class SeedService {
  constructor(private prisma: PrismaService) {}

  async clearAllUsers() {
    try {

      await this.prisma.userRole.deleteMany({});
      await this.prisma.eventParticipation.deleteMany({});
      await this.prisma.comment.deleteMany({});
      await this.prisma.post.deleteMany({});
      await this.prisma.event.deleteMany({});

      const deletedUsers = await this.prisma.user.deleteMany({});

      console.log(`✅ ${deletedUsers.count} utilisateurs supprimés de la base de données`);
      return { message: `${deletedUsers.count} utilisateurs supprimés` };
    } catch (error) {
      console.error('❌ Erreur lors de la suppression des utilisateurs:', error);
      throw error;
    }
  }
  async createTestUsers() {
    try {
      const saltRounds = 12;
      const adminPassword = await bcrypt.hash('admin123', saltRounds);
      const admin = await this.prisma.user.create({
        data: {
          email: 'admin@untissu.fr',
          username: 'admin',
          firstName: 'Admin',
          lastName: 'Système',
          password: adminPassword,
          baseRole: 'ADMIN',
        },
      });

      const moderatorPassword = await bcrypt.hash('moderator123', saltRounds);
      const moderator = await this.prisma.user.create({
        data: {
          email: 'moderator@untissu.fr',
          username: 'moderator',
          firstName: 'Modérateur',
          lastName: 'Test',
          password: moderatorPassword,
          baseRole: 'MODERATOR',
        },
      });

      const memberPassword = await bcrypt.hash('member123', saltRounds);
      const member = await this.prisma.user.create({
        data: {
          email: 'member@untissu.fr',
          username: 'member',
          firstName: 'Membre',
          lastName: 'Test',
          password: memberPassword,
          baseRole: 'MEMBER',
        },
      });

      console.log('✅ Utilisateurs de test créés:');
      console.log(`- Admin: ${admin.email} (ID: ${admin.id})`);
      console.log(`- Modérateur: ${moderator.email} (ID: ${moderator.id})`);
      console.log(`- Membre: ${member.email} (ID: ${member.id})`);

      return {
        admin,
        moderator,
        member,
        message: 'Utilisateurs de test créés avec succès'
      };
    } catch (error) {
      console.error('❌ Erreur lors de la création des utilisateurs de test:', error);
      throw error;
    }
  }

  async createTestRoles() {
    try {
      const admin = await this.prisma.user.findFirst({
        where: { baseRole: 'ADMIN' },
      });

      if (!admin) {
        throw new Error('Aucun administrateur trouvé pour créer les rôles');
      }

      const everyoneRole = await this.prisma.role.upsert({
        where: { name: '@everyone' },
        update: {},
        create: {
          name: '@everyone',
          description: 'Rôle par défaut attribué à tous les membres',
          color: '#99AAB5',
          position: 0,
          permissions: DEFAULT_PERMISSIONS.toString(),
          isDefault: true,
          hoist: false,
          mentionable: false,
          createdById: admin.id,
        },
      });

      const testRoles = [
        {
          name: 'Modérateur',
          description: 'Peut modérer les événements et les membres',
          color: '#5865F2',
          position: 3,
          permissions: PermissionManager.combine(
            Permission.MANAGE_EVENTS,
            Permission.MANAGE_MEMBERS,
            Permission.MANAGE_FORUM,
            Permission.MANAGE_MESSAGES,
            Permission.CREATE_EVENTS,
            Permission.CREATE_POSTS,
          ),
          hoist: true,
          mentionable: true,
        },
        {
          name: 'Organisateur événements',
          description: 'Peut créer et gérer des événements',
          color: '#3b82f6',
          position: 2,
          permissions: PermissionManager.combine(
            Permission.MANAGE_EVENTS,
            Permission.CREATE_EVENTS,
            Permission.MANAGE_OWN_EVENTS,
          ),
          hoist: true,
          mentionable: true,
        },
        {
          name: 'Membre actif',
          description: 'Membres actifs de l\'association',
          color: '#10b981',
          position: 1,
          permissions: PermissionManager.combine(
            Permission.CREATE_EVENTS,
            Permission.CREATE_POSTS,
            Permission.SEND_MESSAGES,
            Permission.MENTION_EVERYONE,
          ),
          hoist: false,
          mentionable: true,
        },
      ];

      const createdRoles: any[] = [everyoneRole];
      for (const roleData of testRoles) {
        const role = await this.prisma.role.create({
          data: {
            ...roleData,
            createdById: admin.id,
          },
        });
        createdRoles.push(role);
      }

      console.log(`✅ ${createdRoles.length} rôles créés (incluant @everyone)`);
      return { roles: createdRoles, message: `${createdRoles.length} rôles créés` };
    } catch (error) {
      console.error('❌ Erreur lors de la création des rôles:', error);
      throw error;
    }
  }

  async resetDatabase() {
    await this.clearAllUsers();
    const users = await this.createTestUsers();
    const roles = await this.createTestRoles();

    await this.assignTestRoles();

    return {
      message: 'Base de données réinitialisée avec succès',
      users: users.message,
      roles: roles.message
    };
  }

  async assignTestRoles() {
    try {
      const admin = await this.prisma.user.findFirst({
        where: { email: 'admin@untissu.fr' },
      });
      const moderator = await this.prisma.user.findFirst({
        where: { email: 'moderator@untissu.fr' },
      });
      const member = await this.prisma.user.findFirst({
        where: { email: 'member@untissu.fr' },
      });

      const moderatorRole = await this.prisma.role.findFirst({
        where: { name: 'Modérateur' },
      });
      const organizerRole = await this.prisma.role.findFirst({
        where: { name: 'Organisateur événements' },
      });
      const activeRole = await this.prisma.role.findFirst({
        where: { name: 'Membre actif' },
      });

      if (!admin || !moderator || !member) {
        console.log('⚠️ Utilisateurs de test non trouvés');
        return;
      }

      if (moderatorRole && organizerRole && moderator) {
        await this.prisma.userRole.create({
          data: {
            userId: moderator.id,
            roleId: moderatorRole.id,
            assignedById: admin!.id,
          },
        });
        await this.prisma.userRole.create({
          data: {
            userId: moderator.id,
            roleId: organizerRole.id,
            assignedById: admin!.id,
          },
        });
        console.log(`✅ Rôles assignés au modérateur: Modérateur, Organisateur événements`);
      }

      if (activeRole && member && admin) {
        await this.prisma.userRole.create({
          data: {
            userId: member.id,
            roleId: activeRole.id,
            assignedById: admin.id,
          },
        });
        console.log(`✅ Rôle assigné au membre: Membre actif`);
      }

      console.log('✅ Rôles personnalisés assignés aux utilisateurs de test');
      return { message: 'Rôles assignés avec succès' };
    } catch (error) {
      console.error('❌ Erreur lors de l\'assignation des rôles:', error);
      throw error;
    }
  }
}
