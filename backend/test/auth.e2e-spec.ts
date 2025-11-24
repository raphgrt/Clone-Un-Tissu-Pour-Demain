import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { agent as request } from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/database/prisma.service';

describe('Auth (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;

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
          contains: '@authtest.com',
        },
      },
    });
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /auth/register', () => {
    it('devrait créer un nouveau compte utilisateur', async () => {
      const userData = {
        email: 'newuser@authtest.com',
        username: 'newuser',
        firstName: 'New',
        lastName: 'User',
        password: 'password123',
      };

      const response = await request(app.getHttpServer())
        .post('/auth/register')
        .send(userData)
        .expect(201);

      expect(response.body).toHaveProperty('access_token');
      expect(response.body).toHaveProperty('user');
      expect(response.body.user.email).toBe(userData.email);
      expect(response.body.user.username).toBe(userData.username);
      expect(response.body.user.firstName).toBe(userData.firstName);
      expect(response.body.user.lastName).toBe(userData.lastName);
      expect(response.body.user.baseRole).toBe('MEMBER');
      expect(response.body.user).not.toHaveProperty('password');
    });

    it('devrait échouer avec un email invalide', async () => {
      const invalidData = {
        email: 'invalid-email',
        username: 'testuser',
        firstName: 'Test',
        lastName: 'User',
        password: 'password123',
      };

      const response = await request(app.getHttpServer())
        .post('/auth/register')
        .send(invalidData)
        .expect(400);

      expect(response.body.message).toBeDefined();
      const message = Array.isArray(response.body.message) 
        ? response.body.message.join(' ').toLowerCase() 
        : response.body.message.toLowerCase();
      expect(message).toContain('email');
    });

    it('devrait échouer avec un username trop court', async () => {
      const invalidData = {
        email: 'test2@authtest.com',
        username: 'ab',
        firstName: 'Test',
        lastName: 'User',
        password: 'password123',
      };

      const response = await request(app.getHttpServer())
        .post('/auth/register')
        .send(invalidData)
        .expect(400);

      expect(response.body.message).toBeDefined();
      const message = Array.isArray(response.body.message) 
        ? response.body.message.join(' ').toLowerCase() 
        : response.body.message.toLowerCase();
      expect(message).toContain('utilisateur');
    });

    it('devrait échouer avec un mot de passe trop court', async () => {
      const invalidData = {
        email: 'test3@authtest.com',
        username: 'testuser3',
        firstName: 'Test',
        lastName: 'User',
        password: 'short',
      };

      const response = await request(app.getHttpServer())
        .post('/auth/register')
        .send(invalidData)
        .expect(400);

      expect(response.body.message).toBeDefined();
      const message = Array.isArray(response.body.message) 
        ? response.body.message.join(' ').toLowerCase() 
        : response.body.message.toLowerCase();
      expect(message).toContain('mot de passe');
    });

    it('devrait échouer avec un email déjà utilisé', async () => {
      const userData = {
        email: 'duplicate@authtest.com',
        username: 'duplicate1',
        firstName: 'Test',
        lastName: 'User',
        password: 'password123',
      };

      // Créer le premier utilisateur
      await request(app.getHttpServer())
        .post('/auth/register')
        .send(userData)
        .expect(201);

      // Essayer de créer un deuxième avec le même email
      const duplicateData = { ...userData, username: 'duplicate2' };
      await request(app.getHttpServer())
        .post('/auth/register')
        .send(duplicateData)
        .expect(409);
    });

    it('devrait échouer avec un username déjà utilisé', async () => {
      const userData = {
        email: 'user1@authtest.com',
        username: 'sameusername',
        firstName: 'Test',
        lastName: 'User',
        password: 'password123',
      };

      // Créer le premier utilisateur
      await request(app.getHttpServer())
        .post('/auth/register')
        .send(userData)
        .expect(201);

      // Essayer de créer un deuxième avec le même username
      const duplicateData = { ...userData, email: 'user2@authtest.com' };
      await request(app.getHttpServer())
        .post('/auth/register')
        .send(duplicateData)
        .expect(409);
    });

    it('devrait échouer avec des champs manquants', async () => {
      const incompleteData = {
        email: 'incomplete@authtest.com',
        username: 'incomplete',
      };

      await request(app.getHttpServer())
        .post('/auth/register')
        .send(incompleteData)
        .expect(400);
    });
  });

  describe('POST /auth/login', () => {
    const testUser = {
      email: 'logintest@authtest.com',
      username: 'logintest',
      firstName: 'Login',
      lastName: 'Test',
      password: 'password123',
    };

    beforeAll(async () => {
      // Créer un utilisateur de test pour le login
      await request(app.getHttpServer())
        .post('/auth/register')
        .send(testUser);
    });

    it('devrait se connecter avec des credentials valides', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: testUser.email,
          password: testUser.password,
        })
        .expect(201);

      expect(response.body).toHaveProperty('access_token');
      expect(response.body).toHaveProperty('user');
      expect(response.body.user.email).toBe(testUser.email);
      expect(response.body.user).not.toHaveProperty('password');
    });

    it('devrait échouer avec un email invalide', async () => {
      await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: 'wrongemail@authtest.com',
          password: testUser.password,
        })
        .expect(401);
    });

    it('devrait échouer avec un mot de passe invalide', async () => {
      await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: testUser.email,
          password: 'wrongpassword',
        })
        .expect(401);
    });

    it('devrait échouer avec un email mal formaté', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: 'not-an-email',
          password: 'password123',
        })
        .expect(400);

      expect(response.body.message).toBeDefined();
      const message = Array.isArray(response.body.message) 
        ? response.body.message.join(' ').toLowerCase() 
        : response.body.message.toLowerCase();
      expect(message).toContain('email');
    });

    it('devrait échouer avec des champs manquants', async () => {
      await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: testUser.email,
        })
        .expect(400);
    });
  });

  describe('Token Validation', () => {
    it('devrait pouvoir utiliser le token pour accéder aux routes protégées', async () => {
      const userData = {
        email: 'tokentest@authtest.com',
        username: 'tokentest',
        firstName: 'Token',
        lastName: 'Test',
        password: 'password123',
      };

      const registerResponse = await request(app.getHttpServer())
        .post('/auth/register')
        .send(userData);

      const token = registerResponse.body.access_token;

      // Utiliser le token pour accéder à une route protégée
      const response = await request(app.getHttpServer())
        .get('/users/me')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(response.body.email).toBe(userData.email);
    });

    it('devrait échouer avec un token invalide', async () => {
      await request(app.getHttpServer())
        .get('/users/me')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);
    });

    it('devrait échouer sans token', async () => {
      await request(app.getHttpServer())
        .get('/users/me')
        .expect(401);
    });
  });
});
