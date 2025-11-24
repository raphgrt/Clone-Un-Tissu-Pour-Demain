import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { agent as request } from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/database/prisma.service';

describe('Events (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let adminToken: string;
  let adminId: number;
  let memberToken: string;
  let memberId: number;
  let eventId: number;
  let privateEventId: number;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();

    prisma = app.get<PrismaService>(PrismaService);

    // Nettoyer les données de test
    await prisma.eventParticipation.deleteMany({});
    await prisma.event.deleteMany({});
    await prisma.user.deleteMany({
      where: {
        email: {
          contains: '@eventstest.com',
        },
      },
    });

    // Créer un admin
    const adminResponse = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        email: 'admin@eventstest.com',
        username: 'eventadmin',
        firstName: 'Event',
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
        email: 'admin@eventstest.com',
        password: 'password123',
      });
    adminToken = adminLogin.body.access_token;

    // Créer un membre
    const memberResponse = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        email: 'member@eventstest.com',
        username: 'eventmember',
        firstName: 'Event',
        lastName: 'Member',
        password: 'password123',
      });

    memberToken = memberResponse.body.access_token;
    memberId = memberResponse.body.user.id;
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /events', () => {
    it('devrait créer un nouvel événement public', async () => {
      const eventData = {
        title: 'Réunion Test',
        description: 'Description de la réunion',
        startDate: new Date('2025-12-01T10:00:00Z').toISOString(),
        endDate: new Date('2025-12-01T12:00:00Z').toISOString(),
        location: 'Salle de réunion',
        maxParticipants: 20,
        isPublic: true,
        isMandatory: false,
      };

      const response = await request(app.getHttpServer())
        .post('/events')
        .set('Authorization', `Bearer ${memberToken}`)
        .send(eventData)
        .expect(201);

      expect(response.body.title).toBe(eventData.title);
      expect(response.body.description).toBe(eventData.description);
      expect(response.body.location).toBe(eventData.location);
      expect(response.body.maxParticipants).toBe(eventData.maxParticipants);
      expect(response.body.isPublic).toBe(true);
      expect(response.body.organizerId).toBe(memberId);

      eventId = response.body.id;
    });

    it('devrait créer un événement privé', async () => {
      const eventData = {
        title: 'Événement Privé',
        description: 'Événement réservé aux membres',
        startDate: new Date('2025-12-15T14:00:00Z').toISOString(),
        location: 'Local',
        isPublic: false,
      };

      const response = await request(app.getHttpServer())
        .post('/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(eventData)
        .expect(201);

      expect(response.body.isPublic).toBe(false);
      privateEventId = response.body.id;
    });

    it('devrait créer un événement obligatoire', async () => {
      const eventData = {
        title: 'Assemblée Générale',
        startDate: new Date('2025-11-20T18:00:00Z').toISOString(),
        isMandatory: true,
        isPublic: false,
      };

      const response = await request(app.getHttpServer())
        .post('/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(eventData)
        .expect(201);

      expect(response.body.isMandatory).toBe(true);
    });

    it('devrait échouer avec des données invalides', async () => {
      const invalidData = {
        title: '', // titre vide
        startDate: 'invalid-date',
      };

      await request(app.getHttpServer())
        .post('/events')
        .set('Authorization', `Bearer ${memberToken}`)
        .send(invalidData)
        .expect(400);
    });

    it('devrait échouer sans authentification', async () => {
      await request(app.getHttpServer())
        .post('/events')
        .send({
          title: 'Test Event',
          startDate: new Date().toISOString(),
        })
        .expect(401);
    });
  });

  describe('GET /events', () => {
    it('devrait retourner tous les événements publics par défaut', async () => {
      const response = await request(app.getHttpServer())
        .get('/events')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
      
      // Vérifier que seuls les événements publics sont retournés
      response.body.forEach((event: any) => {
        expect(event.isPublic).toBe(true);
      });
    });

    it('devrait retourner tous les événements (publics et privés) avec includePrivate', async () => {
      const response = await request(app.getHttpServer())
        .get('/events?includePrivate=true')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      
      // Doit contenir à la fois des événements publics et privés
      const hasPublic = response.body.some((e: any) => e.isPublic === true);
      const hasPrivate = response.body.some((e: any) => e.isPublic === false);
      
      expect(hasPublic).toBe(true);
      expect(hasPrivate).toBe(true);
    });
  });

  describe('GET /events/:id', () => {
    it('devrait retourner un événement par son ID', async () => {
      expect(eventId).toBeDefined();
      
      const response = await request(app.getHttpServer())
        .get(`/events/${eventId}`)
        .expect(200);

      expect(response.body.id).toBe(eventId);
      expect(response.body.title).toBe('Réunion Test');
    });

    it('devrait retourner 404 pour un événement inexistant', async () => {
      await request(app.getHttpServer())
        .get('/events/999999')
        .expect(404);
    });
  });

  describe('PATCH /events/:id', () => {
    it('devrait permettre au créateur de modifier son événement', async () => {
      const updateData = {
        title: 'Réunion Test Modifiée',
        description: 'Description mise à jour',
      };

      const response = await request(app.getHttpServer())
        .patch(`/events/${eventId}`)
        .set('Authorization', `Bearer ${memberToken}`)
        .send(updateData)
        .expect(200);

      expect(response.body.title).toBe(updateData.title);
      expect(response.body.description).toBe(updateData.description);
    });

    it('devrait permettre à un admin de modifier n\'importe quel événement', async () => {
      const updateData = {
        location: 'Nouvelle salle',
        maxParticipants: 30,
      };

      const response = await request(app.getHttpServer())
        .patch(`/events/${eventId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send(updateData)
        .expect(200);

      expect(response.body.location).toBe(updateData.location);
      expect(response.body.maxParticipants).toBe(updateData.maxParticipants);
    });

    it('devrait échouer si un autre utilisateur essaie de modifier', async () => {
      // privateEventId a été créé par adminToken
      await request(app.getHttpServer())
        .patch(`/events/${privateEventId}`)
        .set('Authorization', `Bearer ${memberToken}`)
        .send({ title: 'Hacked' })
        .expect(403);
    });

    it('devrait échouer sans authentification', async () => {
      await request(app.getHttpServer())
        .patch(`/events/${eventId}`)
        .send({ title: 'Test' })
        .expect(401);
    });
  });

  describe('POST /events/:id/join', () => {
    it('devrait permettre à un utilisateur de rejoindre un événement', async () => {
      const response = await request(app.getHttpServer())
        .post(`/events/${eventId}/join`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(201);

      expect(response.body.eventId).toBe(eventId);
      expect(response.body.userId).toBe(adminId);
    });

    it('devrait échouer si l\'utilisateur a déjà rejoint', async () => {
      await request(app.getHttpServer())
        .post(`/events/${eventId}/join`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(400);
    });

    it('devrait échouer pour un événement inexistant', async () => {
      await request(app.getHttpServer())
        .post('/events/999999/join')
        .set('Authorization', `Bearer ${memberToken}`)
        .expect(404);
    });

    it('devrait échouer sans authentification', async () => {
      await request(app.getHttpServer())
        .post(`/events/${eventId}/join`)
        .expect(401);
    });
  });

  describe('DELETE /events/:id/leave', () => {
    it('devrait permettre à un utilisateur de quitter un événement', async () => {
      await request(app.getHttpServer())
        .delete(`/events/${eventId}/leave`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);
    });

    it('devrait échouer si l\'utilisateur n\'a pas rejoint l\'événement', async () => {
      await request(app.getHttpServer())
        .delete(`/events/${eventId}/leave`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(400);
    });

    it('devrait échouer sans authentification', async () => {
      await request(app.getHttpServer())
        .delete(`/events/${eventId}/leave`)
        .expect(401);
    });
  });

  describe('DELETE /events/:id', () => {
    let eventToDelete: number;

    beforeAll(async () => {
      const response = await request(app.getHttpServer())
        .post('/events')
        .set('Authorization', `Bearer ${memberToken}`)
        .send({
          title: 'Event to Delete',
          startDate: new Date('2025-12-20T10:00:00Z').toISOString(),
        });

      eventToDelete = response.body.id;
    });

    it('devrait permettre au créateur de supprimer son événement', async () => {
      await request(app.getHttpServer())
        .delete(`/events/${eventToDelete}`)
        .set('Authorization', `Bearer ${memberToken}`)
        .expect(200);

      // Vérifier que l'événement est supprimé
      await request(app.getHttpServer())
        .get(`/events/${eventToDelete}`)
        .expect(404);
    });

    it('devrait permettre à un admin de supprimer n\'importe quel événement', async () => {
      // Créer un événement à supprimer par l'admin
      const event = await request(app.getHttpServer())
        .post('/events')
        .set('Authorization', `Bearer ${memberToken}`)
        .send({
          title: 'Admin Delete Test',
          startDate: new Date('2025-12-25T10:00:00Z').toISOString(),
        });

      await request(app.getHttpServer())
        .delete(`/events/${event.body.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);
    });

    it('devrait échouer si un autre utilisateur essaie de supprimer', async () => {
      await request(app.getHttpServer())
        .delete(`/events/${privateEventId}`)
        .set('Authorization', `Bearer ${memberToken}`)
        .expect(403);
    });

    it('devrait échouer sans authentification', async () => {
      await request(app.getHttpServer())
        .delete(`/events/${privateEventId}`)
        .expect(401);
    });
  });
});
