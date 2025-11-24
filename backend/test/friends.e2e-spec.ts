import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { agent as request } from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/database/prisma.service';

describe('Friends (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let user1Token: string;
  let user1Id: number;
  let user2Token: string;
  let user2Id: number;
  let user3Token: string;
  let user3Id: number;
  let friendRequestId: number;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();

    prisma = app.get<PrismaService>(PrismaService);

    // Nettoyer les données de test
    await prisma.friendRequest.deleteMany({});
    await prisma.user.deleteMany({
      where: {
        email: {
          contains: '@friendstest.com',
        },
      },
    });

    // Créer trois utilisateurs pour les tests
    const user1Response = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        email: 'user1@friendstest.com',
        username: 'frienduser1',
        firstName: 'User',
        lastName: 'One',
        password: 'password123',
      });

    user1Token = user1Response.body.access_token;
    user1Id = user1Response.body.user.id;

    const user2Response = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        email: 'user2@friendstest.com',
        username: 'frienduser2',
        firstName: 'User',
        lastName: 'Two',
        password: 'password123',
      });

    user2Token = user2Response.body.access_token;
    user2Id = user2Response.body.user.id;

    const user3Response = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        email: 'user3@friendstest.com',
        username: 'frienduser3',
        firstName: 'User',
        lastName: 'Three',
        password: 'password123',
      });

    user3Token = user3Response.body.access_token;
    user3Id = user3Response.body.user.id;
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /friends/request', () => {
    it('devrait envoyer une demande d\'ami', async () => {
      const response = await request(app.getHttpServer())
        .post('/friends/request')
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          receiverId: user2Id,
          message: 'Bonjour, veux-tu être mon ami ?',
        })
        .expect(201);

      expect(response.body.senderId).toBe(user1Id);
      expect(response.body.receiverId).toBe(user2Id);
      expect(response.body.status).toBe('PENDING');
      expect(response.body.message).toBe('Bonjour, veux-tu être mon ami ?');

      friendRequestId = response.body.id;
    });

    it('devrait envoyer une demande sans message', async () => {
      const response = await request(app.getHttpServer())
        .post('/friends/request')
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          receiverId: user3Id,
        })
        .expect(201);

      expect(response.body.senderId).toBe(user1Id);
      expect(response.body.receiverId).toBe(user3Id);
      expect(response.body.message).toBeNull();
    });

    it('devrait échouer si on envoie une demande à soi-même', async () => {
      await request(app.getHttpServer())
        .post('/friends/request')
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          receiverId: user1Id,
        })
        .expect(400);
    });

    it('devrait échouer si une demande existe déjà', async () => {
      await request(app.getHttpServer())
        .post('/friends/request')
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          receiverId: user2Id,
        })
        .expect(409);
    });

    it('devrait échouer si le destinataire n\'existe pas', async () => {
      await request(app.getHttpServer())
        .post('/friends/request')
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          receiverId: 999999,
        })
        .expect(404);
    });

    it('devrait échouer avec des données invalides', async () => {
      await request(app.getHttpServer())
        .post('/friends/request')
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          receiverId: 'not-a-number',
        })
        .expect(400);
    });

    it('devrait échouer sans authentification', async () => {
      await request(app.getHttpServer())
        .post('/friends/request')
        .send({
          receiverId: user2Id,
        })
        .expect(401);
    });
  });

  describe('GET /friends/requests/received', () => {
    it('devrait retourner les demandes reçues', async () => {
      const response = await request(app.getHttpServer())
        .get('/friends/requests/received')
        .set('Authorization', `Bearer ${user2Token}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
      
      const request1 = response.body.find((r: any) => r.id === friendRequestId);
      expect(request1).toBeDefined();
      expect(request1.senderId).toBe(user1Id);
      expect(request1.receiverId).toBe(user2Id);
    });

    it('devrait filtrer par statut PENDING', async () => {
      const response = await request(app.getHttpServer())
        .get('/friends/requests/received?status=PENDING')
        .set('Authorization', `Bearer ${user2Token}`)
        .expect(200);

      response.body.forEach((req: any) => {
        expect(req.status).toBe('PENDING');
      });
    });

    it('devrait retourner un tableau vide si aucune demande', async () => {
      // user3 n'a envoyé aucune demande, donc user2 ne devrait avoir qu'une seule
      const response = await request(app.getHttpServer())
        .get('/friends/requests/received')
        .set('Authorization', `Bearer ${user3Token}`)
        .expect(200);

      const fromUser2 = response.body.filter((r: any) => r.senderId === user2Id);
      expect(fromUser2.length).toBe(0);
    });

    it('devrait échouer sans authentification', async () => {
      await request(app.getHttpServer())
        .get('/friends/requests/received')
        .expect(401);
    });
  });

  describe('GET /friends/requests/sent', () => {
    it('devrait retourner les demandes envoyées', async () => {
      const response = await request(app.getHttpServer())
        .get('/friends/requests/sent')
        .set('Authorization', `Bearer ${user1Token}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBe(2); // user1 a envoyé 2 demandes
      
      const toUser2 = response.body.find((r: any) => r.receiverId === user2Id);
      expect(toUser2).toBeDefined();
    });

    it('devrait filtrer par statut', async () => {
      const response = await request(app.getHttpServer())
        .get('/friends/requests/sent?status=PENDING')
        .set('Authorization', `Bearer ${user1Token}`)
        .expect(200);

      response.body.forEach((req: any) => {
        expect(req.status).toBe('PENDING');
      });
    });

    it('devrait échouer sans authentification', async () => {
      await request(app.getHttpServer())
        .get('/friends/requests/sent')
        .expect(401);
    });
  });

  describe('PATCH /friends/request/:id', () => {
    it('devrait accepter une demande d\'ami', async () => {
      const response = await request(app.getHttpServer())
        .patch(`/friends/request/${friendRequestId}`)
        .set('Authorization', `Bearer ${user2Token}`)
        .send({
          status: 'ACCEPTED',
        })
        .expect(200);

      expect(response.body.status).toBe('ACCEPTED');
    });

    it('devrait échouer si ce n\'est pas le destinataire', async () => {
      // user1 ne peut pas répondre à sa propre demande
      await request(app.getHttpServer())
        .patch(`/friends/request/${friendRequestId}`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          status: 'DECLINED',
        })
        .expect(403);
    });

    it('devrait refuser une demande d\'ami', async () => {
      // user3 refuse la demande de user1
      const requests = await request(app.getHttpServer())
        .get('/friends/requests/received')
        .set('Authorization', `Bearer ${user3Token}`);

      const requestToDecline = requests.body.find(
        (r: any) => r.senderId === user1Id
      );

      const response = await request(app.getHttpServer())
        .patch(`/friends/request/${requestToDecline.id}`)
        .set('Authorization', `Bearer ${user3Token}`)
        .send({
          status: 'DECLINED',
        })
        .expect(200);

      expect(response.body.status).toBe('DECLINED');
    });

    it('devrait échouer avec un statut invalide', async () => {
      await request(app.getHttpServer())
        .patch(`/friends/request/${friendRequestId}`)
        .set('Authorization', `Bearer ${user2Token}`)
        .send({
          status: 'INVALID_STATUS',
        })
        .expect(400);
    });

    it('devrait échouer sans authentification', async () => {
      await request(app.getHttpServer())
        .patch(`/friends/request/${friendRequestId}`)
        .send({
          status: 'ACCEPTED',
        })
        .expect(401);
    });
  });

  describe('GET /friends', () => {
    it('devrait retourner la liste des amis', async () => {
      const response = await request(app.getHttpServer())
        .get('/friends')
        .set('Authorization', `Bearer ${user1Token}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
      
      // user2 devrait être dans la liste des amis de user1
      const friend = response.body.find((f: any) => f.id === user2Id);
      expect(friend).toBeDefined();
    });

    it('devrait retourner un tableau vide si pas d\'amis', async () => {
      // user3 a refusé la demande, donc user1 et user3 ne sont pas amis
      const response = await request(app.getHttpServer())
        .get('/friends')
        .set('Authorization', `Bearer ${user3Token}`)
        .expect(200);

      expect(response.body.length).toBe(0);
    });

    it('devrait échouer sans authentification', async () => {
      await request(app.getHttpServer())
        .get('/friends')
        .expect(401);
    });
  });

  describe('GET /friends/check/:userId', () => {
    it('devrait confirmer que deux utilisateurs sont amis', async () => {
      const response = await request(app.getHttpServer())
        .get(`/friends/check/${user2Id}`)
        .set('Authorization', `Bearer ${user1Token}`)
        .expect(200);

      expect(response.body.areFriends).toBe(true);
    });

    it('devrait confirmer que deux utilisateurs ne sont pas amis', async () => {
      const response = await request(app.getHttpServer())
        .get(`/friends/check/${user3Id}`)
        .set('Authorization', `Bearer ${user1Token}`)
        .expect(200);

      expect(response.body.areFriends).toBe(false);
    });

    it('devrait échouer sans authentification', async () => {
      await request(app.getHttpServer())
        .get(`/friends/check/${user2Id}`)
        .expect(401);
    });
  });

  describe('DELETE /friends/:friendId', () => {
    it('devrait supprimer un ami', async () => {
      await request(app.getHttpServer())
        .delete(`/friends/${user2Id}`)
        .set('Authorization', `Bearer ${user1Token}`)
        .expect(200);

      // Vérifier que l'amitié est supprimée
      const checkResponse = await request(app.getHttpServer())
        .get(`/friends/check/${user2Id}`)
        .set('Authorization', `Bearer ${user1Token}`);

      expect(checkResponse.body.areFriends).toBe(false);
    });

    it('devrait échouer si les utilisateurs ne sont pas amis', async () => {
      await request(app.getHttpServer())
        .delete(`/friends/${user3Id}`)
        .set('Authorization', `Bearer ${user1Token}`)
        .expect(400);
    });

    it('devrait échouer sans authentification', async () => {
      await request(app.getHttpServer())
        .delete(`/friends/${user2Id}`)
        .expect(401);
    });
  });
});
