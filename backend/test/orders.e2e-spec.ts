import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { agent as request } from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/database/prisma.service';

describe('Orders (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let adminToken: string;
  let productId1: number;
  let productId2: number;
  let orderId: number;
  let orderNumber: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();

    prisma = app.get<PrismaService>(PrismaService);

    // Nettoyer la base de données
    await prisma.orderItem.deleteMany({});
    await prisma.order.deleteMany({});
    await prisma.product.deleteMany({});
    await prisma.user.deleteMany({
      where: {
        email: {
          contains: '@orderstest.com',
        },
      },
    });

    // Créer un utilisateur admin de test
    const registerResponse = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        email: 'admin@orderstest.com',
        username: 'orderadmin',
        firstName: 'Order',
        lastName: 'Admin',
        password: 'password123',
      });

    adminToken = registerResponse.body.access_token;
    const adminId = registerResponse.body.user.id;

    // Définir le rôle admin
    await prisma.user.update({
      where: { id: adminId },
      data: { baseRole: 'ADMIN' },
    });

    // Re-login pour obtenir un token avec le nouveau rôle
    const adminLogin = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'admin@orderstest.com',
        password: 'password123',
      });
    adminToken = adminLogin.body.access_token;

    // Créer des produits de test
    const product1 = await request(app.getHttpServer())
      .post('/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Produit Test 1',
        description: 'Description produit 1',
        price: 30.00,
        category: 'HAUT',
        size: 'M',
        color: 'Bleu',
        condition: 'BON',
      });
    productId1 = product1.body.id;

    const product2 = await request(app.getHttpServer())
      .post('/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Produit Test 2',
        description: 'Description produit 2',
        price: 45.00,
        category: 'ROBE',
        size: 'L',
        color: 'Rouge',
        condition: 'EXCELLENT',
      });
    productId2 = product2.body.id;
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /orders', () => {
    it('devrait créer une nouvelle commande (public)', async () => {
      const orderData = {
        items: [
          {
            productId: productId1,
            quantity: 1,
            price: 30.00,
          },
          {
            productId: productId2,
            quantity: 1,
            price: 45.00,
          },
        ],
        buyerName: 'Jean Dupont',
        buyerEmail: 'jean.dupont@test.com',
        phone: '0612345678',
        shippingAddress: '123 rue de Test',
        shippingCity: 'Paris',
        shippingZip: '75001',
        shippingCountry: 'France',
        notes: 'Livraison après 18h',
      };

      const response = await request(app.getHttpServer())
        .post('/orders')
        .send(orderData)
        .expect(201);

      expect(response.body).toMatchObject({
        buyerName: orderData.buyerName,
        buyerEmail: orderData.buyerEmail,
        phone: orderData.phone,
        shippingAddress: orderData.shippingAddress,
        shippingCity: orderData.shippingCity,
        shippingZip: orderData.shippingZip,
        notes: orderData.notes,
        status: 'PENDING',
      });

      expect(response.body.id).toBeDefined();
      expect(response.body.orderNumber).toMatch(/^CMD-\d{6}-\d{4}$/);
      expect(response.body.totalAmount).toBe(75.00);
      expect(response.body.items).toHaveLength(2);

      orderId = response.body.id;
      orderNumber = response.body.orderNumber;
    });

    it('devrait créer une commande avec pays par défaut', async () => {
      const orderData = {
        items: [
          {
            productId: productId1,
            quantity: 1,
            price: 30.00,
          },
        ],
        buyerName: 'Marie Martin',
        buyerEmail: 'marie@test.com',
        phone: '0687654321',
        shippingAddress: '456 avenue Test',
        shippingCity: 'Lyon',
        shippingZip: '69001',
      };

      const response = await request(app.getHttpServer())
        .post('/orders')
        .send(orderData)
        .expect(201);

      expect(response.body.shippingCountry).toBe('France');
    });

    it('devrait échouer si un produit n\'existe pas', async () => {
      const orderData = {
        items: [
          {
            productId: 999999,
            quantity: 1,
            price: 30.00,
          },
        ],
        buyerName: 'Test',
        buyerEmail: 'test@test.com',
        phone: '0612345678',
        shippingAddress: 'Test',
        shippingCity: 'Test',
        shippingZip: '75001',
      };

      await request(app.getHttpServer())
        .post('/orders')
        .send(orderData)
        .expect(400);
    });

    it('devrait échouer avec des données invalides', async () => {
      const invalidData = {
        items: [],
        buyerName: 'Test',
        buyerEmail: 'invalid-email',
        phone: '123',
        shippingAddress: 'Test',
        shippingCity: 'Test',
        shippingZip: '75001',
      };

      await request(app.getHttpServer())
        .post('/orders')
        .send(invalidData)
        .expect(400);
    });
  });

  describe('GET /orders/number/:orderNumber', () => {
    it('devrait retourner une commande par son numéro (public)', async () => {
      const response = await request(app.getHttpServer())
        .get(`/orders/number/${orderNumber}`)
        .expect(200);

      expect(response.body.orderNumber).toBe(orderNumber);
      expect(response.body.id).toBe(orderId);
      expect(response.body.buyerName).toBe('Jean Dupont');
      expect(response.body.items).toHaveLength(2);
    });

    it('devrait retourner 404 pour un numéro invalide', async () => {
      await request(app.getHttpServer())
        .get('/orders/number/CMD-999999-9999')
        .expect(404);
    });
  });

  describe('GET /orders (admin)', () => {
    it('devrait retourner toutes les commandes pour un admin', async () => {
      const response = await request(app.getHttpServer())
        .get('/orders')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
    });

    it('devrait filtrer par statut', async () => {
      const response = await request(app.getHttpServer())
        .get('/orders?status=PENDING')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      response.body.forEach((order: any) => {
        expect(order.status).toBe('PENDING');
      });
    });

    it('devrait échouer sans authentification', async () => {
      await request(app.getHttpServer())
        .get('/orders')
        .expect(401);
    });
  });

  describe('GET /orders/stats', () => {
    it('devrait retourner les statistiques des commandes', async () => {
      const response = await request(app.getHttpServer())
        .get('/orders/stats')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('total');
      expect(response.body).toHaveProperty('pending');
      expect(response.body).toHaveProperty('paid');
      expect(response.body).toHaveProperty('processing');
      expect(response.body).toHaveProperty('shipped');
      expect(response.body).toHaveProperty('delivered');
      expect(response.body).toHaveProperty('cancelled');
      expect(response.body).toHaveProperty('totalRevenue');

      expect(typeof response.body.total).toBe('number');
      expect(response.body.total).toBeGreaterThan(0);
    });

    it('devrait échouer sans authentification', async () => {
      await request(app.getHttpServer())
        .get('/orders/stats')
        .expect(401);
    });
  });

  describe('GET /orders/:id', () => {
    it('devrait retourner une commande par ID (admin)', async () => {
      const response = await request(app.getHttpServer())
        .get(`/orders/${orderId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.id).toBe(orderId);
      expect(response.body.orderNumber).toBe(orderNumber);
      expect(response.body.items).toBeDefined();
    });

    it('devrait retourner 404 pour une commande inexistante', async () => {
      await request(app.getHttpServer())
        .get('/orders/999999')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(404);
    });

    it('devrait échouer sans authentification', async () => {
      await request(app.getHttpServer())
        .get(`/orders/${orderId}`)
        .expect(401);
    });
  });

  describe('PATCH /orders/:id/status', () => {
    it('devrait mettre à jour le statut à PAID', async () => {
      const response = await request(app.getHttpServer())
        .patch(`/orders/${orderId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status: 'PAID' })
        .expect(200);

      expect(response.body.status).toBe('PAID');
      expect(response.body.paidAt).toBeDefined();

      // Vérifier que les produits sont marqués comme vendus
      const product1 = await request(app.getHttpServer())
        .get(`/products/public/${productId1}`)
        .expect(200);
      
      expect(product1.body.sold).toBe(true);
      expect(product1.body.soldAt).toBeDefined();
    });

    it('devrait mettre à jour le statut à SHIPPED', async () => {
      const response = await request(app.getHttpServer())
        .patch(`/orders/${orderId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status: 'SHIPPED' })
        .expect(200);

      expect(response.body.status).toBe('SHIPPED');
      expect(response.body.shippedAt).toBeDefined();
    });

    it('devrait mettre à jour le statut à DELIVERED', async () => {
      const response = await request(app.getHttpServer())
        .patch(`/orders/${orderId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status: 'DELIVERED' })
        .expect(200);

      expect(response.body.status).toBe('DELIVERED');
      expect(response.body.deliveredAt).toBeDefined();
    });

    it('devrait échouer avec un statut invalide', async () => {
      await request(app.getHttpServer())
        .patch(`/orders/${orderId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status: 'INVALID_STATUS' })
        .expect(400);
    });

    it('devrait échouer sans authentification', async () => {
      await request(app.getHttpServer())
        .patch(`/orders/${orderId}/status`)
        .send({ status: 'PROCESSING' })
        .expect(401);
    });
  });

  describe('DELETE /orders/:id (cancel)', () => {
    let orderToCancel: number;

    beforeAll(async () => {
      // Créer une nouvelle commande pour ce test
      const product = await request(app.getHttpServer())
        .post('/products')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Produit pour annulation',
          description: 'Test',
          price: 25.00,
          category: 'ACCESSOIRE',
          size: 'Unique',
          color: 'Noir',
          condition: 'BON',
        });

      const order = await request(app.getHttpServer())
        .post('/orders')
        .send({
          items: [
            {
              productId: product.body.id,
              quantity: 1,
              price: 25.00,
            },
          ],
          buyerName: 'Test Cancel',
          buyerEmail: 'cancel@test.com',
          phone: '0612345678',
          shippingAddress: 'Test',
          shippingCity: 'Test',
          shippingZip: '75001',
        });

      orderToCancel = order.body.id;

      // Marquer comme payée d'abord
      await request(app.getHttpServer())
        .patch(`/orders/${orderToCancel}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status: 'PAID' });
    });

    it('devrait annuler une commande et remettre les produits en vente', async () => {
      const response = await request(app.getHttpServer())
        .delete(`/orders/${orderToCancel}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.status).toBe('CANCELLED');

      // Vérifier que le produit est remis en vente
      const orderDetails = await request(app.getHttpServer())
        .get(`/orders/${orderToCancel}`)
        .set('Authorization', `Bearer ${adminToken}`);

      const productId = orderDetails.body.items[0].productId;
      const product = await request(app.getHttpServer())
        .get(`/products/public/${productId}`)
        .expect(200);

      expect(product.body.sold).toBe(false);
      expect(product.body.soldAt).toBeNull();
    });

    it('devrait échouer pour une commande déjà livrée', async () => {
      // Créer et livrer une commande
      const product = await request(app.getHttpServer())
        .post('/products')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Produit livré',
          description: 'Test',
          price: 20.00,
          category: 'HAUT',
          size: 'S',
          color: 'Blanc',
          condition: 'BON',
        });

      const order = await request(app.getHttpServer())
        .post('/orders')
        .send({
          items: [{ productId: product.body.id, quantity: 1, price: 20.00 }],
          buyerName: 'Test',
          buyerEmail: 'test@test.com',
          phone: '0612345678',
          shippingAddress: 'Test',
          shippingCity: 'Test',
          shippingZip: '75001',
        });

      await request(app.getHttpServer())
        .patch(`/orders/${order.body.id}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status: 'DELIVERED' });

      await request(app.getHttpServer())
        .delete(`/orders/${order.body.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(400);
    });

    it('devrait échouer sans authentification', async () => {
      await request(app.getHttpServer())
        .delete(`/orders/${orderToCancel}`)
        .expect(401);
    });
  });

  describe('GET /orders/my', () => {
    it('devrait retourner les commandes de l\'utilisateur authentifié', async () => {
      const response = await request(app.getHttpServer())
        .get('/orders/my')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      // Les commandes créées avec un token devraient apparaître ici
    });

    it('devrait échouer sans authentification', async () => {
      await request(app.getHttpServer())
        .get('/orders/my')
        .expect(401);
    });
  });
});
