import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { agent as request } from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/database/prisma.service';

describe('Users (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let adminToken: string;
  let adminId: number;
  let memberToken: string;
  let memberId: number;
  let testUserId: number;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();

    prisma = app.get<PrismaService>(PrismaService);

    // Nettoyer les utilisateurs de test
    await prisma.user.deleteMany({
      where: {
        email: {
          contains: '@userstest.com',
        },
      },
    });

    // Créer un admin et un membre pour les tests
    const adminResponse = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        email: 'admin@userstest.com',
        username: 'adminuser',
        firstName: 'Admin',
        lastName: 'User',
        password: 'password123',
      });

    adminToken = adminResponse.body.access_token;
    adminId = adminResponse.body.user.id;

    // Mettre à jour le rôle en admin
    await prisma.user.update({
      where: { id: adminId },
      data: { baseRole: 'ADMIN' },
    });

    // Re-login pour obtenir un token avec le nouveau rôle
    const adminLogin = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'admin@userstest.com',
        password: 'password123',
      });
    adminToken = adminLogin.body.access_token;

    const memberResponse = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        email: 'member@userstest.com',
        username: 'memberuser',
        firstName: 'Member',
        lastName: 'User',
        password: 'password123',
      });

    memberToken = memberResponse.body.access_token;
    memberId = memberResponse.body.user.id;
  });

  afterAll(async () => {
    await app.close();
  });

  describe('GET /users/me', () => {
    it('devrait retourner le profil de l\'utilisateur connecté', async () => {
      const response = await request(app.getHttpServer())
        .get('/users/me')
        .set('Authorization', `Bearer ${memberToken}`)
        .expect(200);

      expect(response.body.email).toBe('member@userstest.com');
      expect(response.body.username).toBe('memberuser');
      expect(response.body).not.toHaveProperty('password');
    });

    it('devrait échouer sans token', async () => {
      await request(app.getHttpServer())
        .get('/users/me')
        .expect(401);
    });
  });

  describe('POST /users (create user)', () => {
    it('devrait créer un utilisateur en tant qu\'admin', async () => {
      const timestamp = Date.now();
      const userData = {
        email: `newuser${timestamp}@userstest.com`,
        username: `newuser${timestamp}`,
        firstName: 'New',
        lastName: 'User',
        password: 'password123',
      };

      const response = await request(app.getHttpServer())
        .post('/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(userData)
        .expect(201);

      expect(response.body.email).toBe(userData.email);
      expect(response.body.username).toBe(userData.username);
      expect(response.body).not.toHaveProperty('password');

      testUserId = response.body.id;
    });

    it('devrait échouer si un membre essaie de créer un utilisateur', async () => {
      const userData = {
        email: 'forbidden@userstest.com',
        username: 'forbidden',
        firstName: 'Forbidden',
        lastName: 'User',
        password: 'password123',
      };

      await request(app.getHttpServer())
        .post('/users')
        .set('Authorization', `Bearer ${memberToken}`)
        .send(userData)
        .expect(403);
    });

    it('devrait échouer sans authentification', async () => {
      await request(app.getHttpServer())
        .post('/users')
        .send({
          email: 'test@userstest.com',
          username: 'test',
          firstName: 'Test',
          lastName: 'User',
          password: 'password123',
        })
        .expect(401);
    });
  });

  describe('GET /users', () => {
    it('devrait retourner tous les utilisateurs pour un admin', async () => {
      const response = await request(app.getHttpServer())
        .get('/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
    });

    it('devrait échouer pour un membre', async () => {
      await request(app.getHttpServer())
        .get('/users')
        .set('Authorization', `Bearer ${memberToken}`)
        .expect(403);
    });

    it('devrait échouer sans authentification', async () => {
      await request(app.getHttpServer())
        .get('/users')
        .expect(401);
    });
  });

  describe('GET /users/:id', () => {
    it('devrait permettre à un utilisateur de voir son propre profil', async () => {
      const response = await request(app.getHttpServer())
        .get(`/users/${memberId}`)
        .set('Authorization', `Bearer ${memberToken}`)
        .expect(200);

      expect(response.body.id).toBe(memberId);
      expect(response.body.email).toBe('member@userstest.com');
    });

    it('devrait permettre à un admin de voir n\'importe quel profil', async () => {
      const response = await request(app.getHttpServer())
        .get(`/users/${memberId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.id).toBe(memberId);
    });

    it('devrait échouer si un membre essaie de voir un autre profil', async () => {
      await request(app.getHttpServer())
        .get(`/users/${adminId}`)
        .set('Authorization', `Bearer ${memberToken}`)
        .expect(403);
    });

    it('devrait échouer sans authentification', async () => {
      await request(app.getHttpServer())
        .get(`/users/${memberId}`)
        .expect(401);
    });
  });

  describe('GET /users/profile/:id', () => {
    it('devrait retourner le profil public avec gestion de la visibilité', async () => {
      const response = await request(app.getHttpServer())
        .get(`/users/profile/${memberId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('username');
      expect(response.body).toHaveProperty('firstName');
      expect(response.body).toHaveProperty('lastName');
    });

    it('devrait échouer sans authentification', async () => {
      await request(app.getHttpServer())
        .get(`/users/profile/${memberId}`)
        .expect(401);
    });
  });

  describe('PATCH /users/:id', () => {
    it('devrait permettre à un utilisateur de modifier son propre profil', async () => {
      const updateData = {
        firstName: 'Updated',
        bio: 'This is my updated bio',
      };

      const response = await request(app.getHttpServer())
        .patch(`/users/${memberId}`)
        .set('Authorization', `Bearer ${memberToken}`)
        .send(updateData)
        .expect(200);

      expect(response.body.firstName).toBe(updateData.firstName);
      expect(response.body.bio).toBe(updateData.bio);
    });

    it('devrait permettre à un admin de modifier n\'importe quel profil', async () => {
      const updateData = {
        firstName: 'AdminUpdated',
      };

      const response = await request(app.getHttpServer())
        .patch(`/users/${testUserId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send(updateData)
        .expect(200);

      expect(response.body.firstName).toBe(updateData.firstName);
    });

    it('devrait échouer si un membre essaie de modifier un autre profil', async () => {
      await request(app.getHttpServer())
        .patch(`/users/${adminId}`)
        .set('Authorization', `Bearer ${memberToken}`)
        .send({ firstName: 'Hacked' })
        .expect(403);
    });

    it('devrait échouer avec des données invalides', async () => {
      await request(app.getHttpServer())
        .patch(`/users/${memberId}`)
        .set('Authorization', `Bearer ${memberToken}`)
        .send({
          email: 'invalid-email',
          username: 'ab', // trop court
        })
        .expect(400);
    });

    it('devrait échouer sans authentification', async () => {
      await request(app.getHttpServer())
        .patch(`/users/${memberId}`)
        .send({ firstName: 'Test' })
        .expect(401);
    });
  });

  describe('DELETE /users/:id', () => {
    let userToDelete: number;

    beforeAll(async () => {
      const response = await request(app.getHttpServer())
        .post('/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          email: 'todelete@userstest.com',
          username: 'todelete',
          firstName: 'To',
          lastName: 'Delete',
          password: 'password123',
        });

      userToDelete = response.body.id;
    });

    it('devrait permettre à un admin de supprimer un utilisateur', async () => {
      await request(app.getHttpServer())
        .delete(`/users/${userToDelete}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      // Vérifier que l'utilisateur est supprimé
      await request(app.getHttpServer())
        .get(`/users/${userToDelete}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(404);
    });

    it('devrait échouer si un admin essaie de se supprimer lui-même', async () => {
      await request(app.getHttpServer())
        .delete(`/users/${adminId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(403);
    });

    it('devrait échouer si un membre essaie de supprimer un utilisateur', async () => {
      await request(app.getHttpServer())
        .delete(`/users/${testUserId}`)
        .set('Authorization', `Bearer ${memberToken}`)
        .expect(403);
    });

    it('devrait échouer sans authentification', async () => {
      await request(app.getHttpServer())
        .delete(`/users/${testUserId}`)
        .expect(401);
    });
  });

  describe('GET /users/:id/permissions', () => {
    it('devrait retourner les permissions d\'un utilisateur pour lui-même', async () => {
      const response = await request(app.getHttpServer())
        .get(`/users/${memberId}/permissions`)
        .set('Authorization', `Bearer ${memberToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('userId');
      expect(response.body).toHaveProperty('permissions');
      expect(response.body).toHaveProperty('combinedPermissions');
    });

    it('devrait permettre à un admin de voir les permissions de n\'importe qui', async () => {
      const response = await request(app.getHttpServer())
        .get(`/users/${memberId}/permissions`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.userId).toBe(memberId);
    });

    it('devrait échouer si un membre essaie de voir les permissions d\'un autre', async () => {
      await request(app.getHttpServer())
        .get(`/users/${adminId}/permissions`)
        .set('Authorization', `Bearer ${memberToken}`)
        .expect(403);
    });

    it('devrait échouer sans authentification', async () => {
      await request(app.getHttpServer())
        .get(`/users/${memberId}/permissions`)
        .expect(401);
    });
  });
});
