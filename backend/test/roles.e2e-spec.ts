import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { agent as request } from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/database/prisma.service';

describe('Roles (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let adminToken: string;
  let adminId: number;
  let moderatorToken: string;
  let moderatorId: number;
  let memberToken: string;
  let memberId: number;
  let roleId: number;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();

    prisma = app.get<PrismaService>(PrismaService);

    // Nettoyer les données de test
    await prisma.userRole.deleteMany({});
    await prisma.role.deleteMany({
      where: {
        name: {
          contains: 'Test',
        },
      },
    });
    await prisma.user.deleteMany({
      where: {
        email: {
          contains: '@rolestest.com',
        },
      },
    });

    // Créer un admin
    const adminResponse = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        email: 'admin@rolestest.com',
        username: 'roleadmin',
        firstName: 'Role',
        lastName: 'Admin',
        password: 'password123',
      });

    adminToken = adminResponse.body.access_token;
    adminId = adminResponse.body.user.id;

    await prisma.user.update({
      where: { id: adminId },
      data: { baseRole: 'ADMIN' },
    });

    // Re-login pour obtenir un token avec le nouveau rôle
    const adminLogin = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'admin@rolestest.com',
        password: 'password123',
      });
    adminToken = adminLogin.body.access_token;

    // Créer un modérateur
    const modResponse = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        email: 'moderator@rolestest.com',
        username: 'rolemoderator',
        firstName: 'Role',
        lastName: 'Moderator',
        password: 'password123',
      });

    moderatorToken = modResponse.body.access_token;
    moderatorId = modResponse.body.user.id;

    await prisma.user.update({
      where: { id: moderatorId },
      data: { baseRole: 'MODERATOR' },
    });

    // Re-login pour obtenir un token avec le nouveau rôle
    const modLogin = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'moderator@rolestest.com',
        password: 'password123',
      });
    moderatorToken = modLogin.body.access_token;

    // Créer un membre
    const memberResponse = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        email: 'member@rolestest.com',
        username: 'rolemember',
        firstName: 'Role',
        lastName: 'Member',
        password: 'password123',
      });

    memberToken = memberResponse.body.access_token;
    memberId = memberResponse.body.user.id;
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /roles', () => {
    it('devrait créer un nouveau rôle en tant qu\'admin', async () => {
      const roleData = {
        name: 'Test Admin Role',
        description: 'Rôle de test créé par admin',
        color: '#FF5733',
        position: 1,
        hoist: true,
        mentionable: true,
        permissionNames: ['CREATE_POSTS', 'MANAGE_EVENTS'],
      };

      const response = await request(app.getHttpServer())
        .post('/roles')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(roleData)
        .expect(201);

      expect(response.body.name).toBe(roleData.name);
      expect(response.body.description).toBe(roleData.description);
      expect(response.body.color).toBe(roleData.color);
      expect(response.body.createdById).toBe(adminId);

      roleId = response.body.id;
    });

    it('devrait créer un rôle en tant que modérateur', async () => {
      const roleData = {
        name: 'Test Moderator Role',
        description: 'Rôle créé par modérateur',
        color: '#3498DB',
      };

      const response = await request(app.getHttpServer())
        .post('/roles')
        .set('Authorization', `Bearer ${moderatorToken}`)
        .send(roleData)
        .expect(201);

      expect(response.body.name).toBe(roleData.name);
      expect(response.body.createdById).toBe(moderatorId);
    });

    it('devrait créer un rôle minimal (seul le nom est requis)', async () => {
      const roleData = {
        name: 'Test Minimal Role',
      };

      const response = await request(app.getHttpServer())
        .post('/roles')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(roleData)
        .expect(201);

      expect(response.body.name).toBe(roleData.name);
    });

    it('devrait échouer si un membre essaie de créer un rôle', async () => {
      await request(app.getHttpServer())
        .post('/roles')
        .set('Authorization', `Bearer ${memberToken}`)
        .send({
          name: 'Forbidden Role',
        })
        .expect(403);
    });

    it('devrait échouer avec des données invalides', async () => {
      const invalidData = {
        name: '', // nom vide
        color: 'not-a-hex-color',
      };

      await request(app.getHttpServer())
        .post('/roles')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(invalidData)
        .expect(400);
    });

    it('devrait échouer sans authentification', async () => {
      await request(app.getHttpServer())
        .post('/roles')
        .send({
          name: 'Test Role',
        })
        .expect(401);
    });
  });

  describe('GET /roles', () => {
    it('devrait retourner tous les rôles pour un admin', async () => {
      const response = await request(app.getHttpServer())
        .get('/roles')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
    });

    it('devrait retourner tous les rôles pour un modérateur', async () => {
      const response = await request(app.getHttpServer())
        .get('/roles')
        .set('Authorization', `Bearer ${moderatorToken}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
    });

    it('devrait échouer pour un membre', async () => {
      await request(app.getHttpServer())
        .get('/roles')
        .set('Authorization', `Bearer ${memberToken}`)
        .expect(403);
    });

    it('devrait échouer sans authentification', async () => {
      await request(app.getHttpServer())
        .get('/roles')
        .expect(401);
    });
  });

  describe('GET /roles/:id', () => {
    it('devrait retourner un rôle par son ID (admin)', async () => {
      const response = await request(app.getHttpServer())
        .get(`/roles/${roleId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.id).toBe(roleId);
      expect(response.body.name).toBe('Test Admin Role');
    });

    it('devrait retourner un rôle par son ID (modérateur)', async () => {
      const response = await request(app.getHttpServer())
        .get(`/roles/${roleId}`)
        .set('Authorization', `Bearer ${moderatorToken}`)
        .expect(200);

      expect(response.body.id).toBe(roleId);
    });

    it('devrait retourner 404 pour un rôle inexistant', async () => {
      await request(app.getHttpServer())
        .get('/roles/999999')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(404);
    });

    it('devrait échouer pour un membre', async () => {
      await request(app.getHttpServer())
        .get(`/roles/${roleId}`)
        .set('Authorization', `Bearer ${memberToken}`)
        .expect(403);
    });

    it('devrait échouer sans authentification', async () => {
      await request(app.getHttpServer())
        .get(`/roles/${roleId}`)
        .expect(401);
    });
  });

  describe('PATCH /roles/:id', () => {
    it('devrait mettre à jour un rôle (admin)', async () => {
      const updateData = {
        name: 'Test Admin Role Updated',
        description: 'Description mise à jour',
        color: '#2ECC71',
      };

      const response = await request(app.getHttpServer())
        .patch(`/roles/${roleId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send(updateData)
        .expect(200);

      expect(response.body.name).toBe(updateData.name);
      expect(response.body.description).toBe(updateData.description);
      expect(response.body.color).toBe(updateData.color);
    });

    it('devrait mettre à jour partiellement un rôle', async () => {
      const updateData = {
        description: 'Seulement la description change',
      };

      const response = await request(app.getHttpServer())
        .patch(`/roles/${roleId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send(updateData)
        .expect(200);

      expect(response.body.description).toBe(updateData.description);
      expect(response.body.name).toBe('Test Admin Role Updated'); // Reste inchangé
    });

    it('devrait échouer si un modérateur essaie de modifier un rôle', async () => {
      await request(app.getHttpServer())
        .patch(`/roles/${roleId}`)
        .set('Authorization', `Bearer ${moderatorToken}`)
        .send({
          name: 'Hacked Role',
        })
        .expect(403);
    });

    it('devrait échouer avec des données invalides', async () => {
      await request(app.getHttpServer())
        .patch(`/roles/${roleId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          color: 'invalid-color',
        })
        .expect(400);
    });

    it('devrait échouer sans authentification', async () => {
      await request(app.getHttpServer())
        .patch(`/roles/${roleId}`)
        .send({
          name: 'Test',
        })
        .expect(401);
    });
  });

  describe('POST /roles/assign', () => {
    it('devrait assigner un rôle à un utilisateur (admin)', async () => {
      const assignData = {
        userId: memberId,
        roleId: roleId,
      };

      const response = await request(app.getHttpServer())
        .post('/roles/assign')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(assignData)
        .expect(201);

      expect(response.body.userId).toBe(memberId);
      expect(response.body.roleId).toBe(roleId);
    });

    it('devrait assigner un rôle en tant qu\'admin', async () => {
      // Créer un nouveau rôle avec une position basse
      const newRole = await request(app.getHttpServer())
        .post('/roles')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Test Assign Role',
          position: 1, // Position basse
        });

      const assignData = {
        userId: memberId,
        roleId: newRole.body.id,
      };

      const response = await request(app.getHttpServer())
        .post('/roles/assign')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(assignData)
        .expect(201);

      expect(response.body.userId).toBe(memberId);
    });

    it('devrait échouer si l\'utilisateur a déjà ce rôle', async () => {
      const assignData = {
        userId: memberId,
        roleId: roleId,
      };

      await request(app.getHttpServer())
        .post('/roles/assign')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(assignData)
        .expect(400);
    });

    it('devrait échouer si l\'utilisateur n\'existe pas', async () => {
      await request(app.getHttpServer())
        .post('/roles/assign')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          userId: 999999,
          roleId: roleId,
        })
        .expect(404);
    });

    it('devrait échouer si le rôle n\'existe pas', async () => {
      await request(app.getHttpServer())
        .post('/roles/assign')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          userId: memberId,
          roleId: 999999,
        })
        .expect(404);
    });

    it('devrait échouer si un membre essaie d\'assigner un rôle', async () => {
      await request(app.getHttpServer())
        .post('/roles/assign')
        .set('Authorization', `Bearer ${memberToken}`)
        .send({
          userId: memberId,
          roleId: roleId,
        })
        .expect(403);
    });

    it('devrait échouer sans authentification', async () => {
      await request(app.getHttpServer())
        .post('/roles/assign')
        .send({
          userId: memberId,
          roleId: roleId,
        })
        .expect(401);
    });
  });

  describe('DELETE /roles/:id', () => {
    let roleToDelete: number;

    beforeEach(async () => {
      // Créer un nouveau rôle pour chaque test de suppression
      const response = await request(app.getHttpServer())
        .post('/roles')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: `Role To Delete ${Date.now()}`, // Nom unique
          description: 'Ce rôle sera supprimé',
          position: 1, // Position basse pour éviter les problèmes de hiérarchie
        });

      roleToDelete = response.body.id;
    });

    it('devrait supprimer un rôle (admin)', async () => {
      const deleteResponse = await request(app.getHttpServer())
        .delete(`/roles/${roleToDelete}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      // Vérifier que le rôle est désactivé (soft delete)
      expect(deleteResponse.body.isActive).toBe(false);
      
      // Le rôle désactivé n'est plus accessible via GET (404)
      await request(app.getHttpServer())
        .get(`/roles/${roleToDelete}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(404);
    });

    it('devrait échouer si un modérateur essaie de supprimer un rôle', async () => {
      await request(app.getHttpServer())
        .delete(`/roles/${roleId}`)
        .set('Authorization', `Bearer ${moderatorToken}`)
        .expect(403);
    });

    it('devrait échouer pour un rôle inexistant', async () => {
      await request(app.getHttpServer())
        .delete('/roles/999999')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(404);
    });

    it('devrait échouer sans authentification', async () => {
      await request(app.getHttpServer())
        .delete(`/roles/${roleId}`)
        .expect(401);
    });
  });
});
