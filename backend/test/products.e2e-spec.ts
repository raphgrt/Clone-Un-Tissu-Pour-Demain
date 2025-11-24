import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { agent as request } from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/database/prisma.service';

describe('Products (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let adminToken: string;
  let productId: number;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();

    prisma = app.get<PrismaService>(PrismaService);

    // Nettoyer la base de données
    await prisma.product.deleteMany({});
    await prisma.orderItem.deleteMany({});
    await prisma.order.deleteMany({});
    await prisma.user.deleteMany({
      where: {
        email: {
          contains: '@productstest.com',
        },
      },
    });

    // Créer un utilisateur admin de test
    const registerResponse = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        email: 'admin@productstest.com',
        username: 'productadmin',
        firstName: 'Product',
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
        email: 'admin@productstest.com',
        password: 'password123',
      });
    adminToken = adminLogin.body.access_token;
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /products', () => {
    it('devrait créer un nouveau produit (admin)', async () => {
      const productData = {
        name: 'Robe vintage test',
        description: 'Une belle robe pour les tests',
        price: 45.50,
        category: 'ROBE',
        size: 'M',
        color: 'Bleu',
        condition: 'EXCELLENT',
        featured: true,
        isRestored: true,
        restorationNotes: 'Ourlet refait',
      };

      const response = await request(app.getHttpServer())
        .post('/products')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(productData)
        .expect(201);

      expect(response.body).toMatchObject({
        name: productData.name,
        description: productData.description,
        price: productData.price,
        category: productData.category,
        condition: productData.condition,
        featured: productData.featured,
        isRestored: productData.isRestored,
      });

      expect(response.body.id).toBeDefined();
      expect(response.body.sold).toBe(false);
      expect(response.body.isActive).toBe(true);
      
      productId = response.body.id;
    });

    it('devrait créer un produit créé par l\'association', async () => {
      const productData = {
        name: 'T-shirt upcyclé',
        description: 'Créé à partir de chutes',
        price: 28.00,
        category: 'HAUT',
        size: 'L',
        color: 'Multicolore',
        condition: 'NEUF',
        isCreatedByAssociation: true,
        materialOrigin: 'Chutes de tissu bio',
        creatorName: 'Marie',
      };

      const response = await request(app.getHttpServer())
        .post('/products')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(productData)
        .expect(201);

      expect(response.body.isCreatedByAssociation).toBe(true);
      expect(response.body.materialOrigin).toBe(productData.materialOrigin);
      expect(response.body.creatorName).toBe(productData.creatorName);
    });

    it('devrait échouer sans authentification', async () => {
      const productData = {
        name: 'Test',
        description: 'Test',
        price: 10,
        category: 'HAUT',
        size: 'M',
        color: 'Rouge',
        condition: 'BON',
      };

      await request(app.getHttpServer())
        .post('/products')
        .send(productData)
        .expect(401);
    });

    it('devrait échouer avec des données invalides', async () => {
      const invalidData = {
        name: 'Test',
        // description manquante
        price: -10, // prix négatif
        category: 'INVALID',
        size: 'M',
        color: 'Rouge',
        condition: 'BON',
      };

      await request(app.getHttpServer())
        .post('/products')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(invalidData)
        .expect(400);
    });
  });

  describe('GET /products/public', () => {
    it('devrait retourner tous les produits publics', async () => {
      const response = await request(app.getHttpServer())
        .get('/products/public')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
      
      // Vérifier qu'aucun produit vendu n'est retourné par défaut
      response.body.forEach((product: any) => {
        expect(product.sold).toBe(false);
        expect(product.isActive).toBe(true);
      });
    });

    it('devrait filtrer par catégorie', async () => {
      const response = await request(app.getHttpServer())
        .get('/products/public?category=ROBE')
        .expect(200);

      response.body.forEach((product: any) => {
        expect(product.category).toBe('ROBE');
      });
    });

    it('devrait filtrer les coups de cœur', async () => {
      const response = await request(app.getHttpServer())
        .get('/products/public?featured=true')
        .expect(200);

      response.body.forEach((product: any) => {
        expect(product.featured).toBe(true);
      });
    });

    it('devrait filtrer les créations de l\'association', async () => {
      const response = await request(app.getHttpServer())
        .get('/products/public?isCreatedByAssociation=true')
        .expect(200);

      response.body.forEach((product: any) => {
        expect(product.isCreatedByAssociation).toBe(true);
      });
    });

    it('devrait filtrer les restaurations', async () => {
      const response = await request(app.getHttpServer())
        .get('/products/public?isRestored=true')
        .expect(200);

      response.body.forEach((product: any) => {
        expect(product.isRestored).toBe(true);
      });
    });

    it('devrait inclure les produits vendus si demandé', async () => {
      // Créer un produit spécifique pour ce test
      const createResponse = await request(app.getHttpServer())
        .post('/products')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Produit à vendre test',
          description: 'Test produit vendu',
          price: 30,
          category: 'ACCESSOIRE',
          size: 'Unique',
          color: 'Rouge',
          condition: 'BON',
        })
        .expect(201);
      
      const testProductId = createResponse.body.id;
      
      // Marquer ce produit comme vendu
      const soldResponse = await request(app.getHttpServer())
        .patch(`/products/${testProductId}/sold`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);
      
      expect(soldResponse.body.sold).toBe(true);

      // Récupérer les produits en incluant les vendus
      const response = await request(app.getHttpServer())
        .get('/products/public?includeSold=true')
        .expect(200);

      const soldProducts = response.body.filter((p: any) => p.sold);
      expect(soldProducts.length).toBeGreaterThanOrEqual(1);
      
      // Vérifier que le produit marqué est dans la liste
      const foundProduct = response.body.find((p: any) => p.id === testProductId);
      expect(foundProduct).toBeDefined();
      expect(foundProduct.sold).toBe(true);
    });
  });

  describe('GET /products/public/:id', () => {
    it('devrait retourner un produit spécifique', async () => {
      const response = await request(app.getHttpServer())
        .get(`/products/public/${productId}`)
        .expect(200);

      expect(response.body.id).toBe(productId);
      expect(response.body.name).toBeDefined();
      expect(response.body.price).toBeDefined();
    });

    it('devrait retourner 404 pour un produit inexistant', async () => {
      await request(app.getHttpServer())
        .get('/products/public/999999')
        .expect(404);
    });
  });

  describe('GET /products (admin)', () => {
    it('devrait retourner tous les produits pour un admin', async () => {
      const response = await request(app.getHttpServer())
        .get('/products')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
    });

    it('devrait filtrer par statut vendu', async () => {
      const response = await request(app.getHttpServer())
        .get('/products?sold=true')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      response.body.forEach((product: any) => {
        expect(product.sold).toBe(true);
      });
    });

    it('devrait échouer sans authentification', async () => {
      await request(app.getHttpServer())
        .get('/products')
        .expect(401);
    });
  });

  describe('GET /products/stats', () => {
    it('devrait retourner les statistiques des produits', async () => {
      const response = await request(app.getHttpServer())
        .get('/products/stats')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('total');
      expect(response.body).toHaveProperty('available');
      expect(response.body).toHaveProperty('sold');
      expect(response.body).toHaveProperty('featured');
      expect(response.body).toHaveProperty('createdByAssociation');
      expect(response.body).toHaveProperty('restored');

      expect(typeof response.body.total).toBe('number');
      expect(response.body.total).toBeGreaterThan(0);
    });

    it('devrait échouer sans authentification', async () => {
      await request(app.getHttpServer())
        .get('/products/stats')
        .expect(401);
    });
  });

  describe('PATCH /products/:id', () => {
    it('devrait mettre à jour un produit', async () => {
      const updateData = {
        name: 'Robe vintage MODIFIÉE',
        price: 50.00,
        featured: false,
      };

      const response = await request(app.getHttpServer())
        .patch(`/products/${productId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send(updateData)
        .expect(200);

      expect(response.body.name).toBe(updateData.name);
      expect(response.body.price).toBe(updateData.price);
      expect(response.body.featured).toBe(updateData.featured);
    });

    it('devrait mettre à jour seulement les champs fournis', async () => {
      const updateData = {
        description: 'Description mise à jour',
      };

      const response = await request(app.getHttpServer())
        .patch(`/products/${productId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send(updateData)
        .expect(200);

      expect(response.body.description).toBe(updateData.description);
      // Le nom ne devrait pas avoir changé
      expect(response.body.name).toBe('Robe vintage MODIFIÉE');
    });

    it('devrait retourner 404 pour un produit inexistant', async () => {
      await request(app.getHttpServer())
        .patch('/products/999999')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Test' })
        .expect(404);
    });

    it('devrait échouer sans authentification', async () => {
      await request(app.getHttpServer())
        .patch(`/products/${productId}`)
        .send({ name: 'Test' })
        .expect(401);
    });
  });

  describe('PATCH /products/:id/sold', () => {
    let newProductId: number;

    beforeAll(async () => {
      // Créer un nouveau produit pour ce test
      const response = await request(app.getHttpServer())
        .post('/products')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Produit pour test vendu',
          description: 'Test',
          price: 20,
          category: 'HAUT',
          size: 'S',
          color: 'Noir',
          condition: 'BON',
        });
      newProductId = response.body.id;
    });

    it('devrait marquer un produit comme vendu', async () => {
      const response = await request(app.getHttpServer())
        .patch(`/products/${newProductId}/sold`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.sold).toBe(true);
      expect(response.body.soldAt).toBeDefined();
    });

    it('devrait échouer sans authentification', async () => {
      await request(app.getHttpServer())
        .patch(`/products/${newProductId}/sold`)
        .expect(401);
    });
  });

  describe('DELETE /products/:id', () => {
    let productToDelete: number;

    beforeAll(async () => {
      const response = await request(app.getHttpServer())
        .post('/products')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Produit à supprimer',
          description: 'Test',
          price: 15,
          category: 'ACCESSOIRE',
          size: 'Unique',
          color: 'Gris',
          condition: 'BON',
        });
      productToDelete = response.body.id;
    });

    it('devrait supprimer un produit', async () => {
      await request(app.getHttpServer())
        .delete(`/products/${productToDelete}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      // Vérifier que le produit n'existe plus
      await request(app.getHttpServer())
        .get(`/products/public/${productToDelete}`)
        .expect(404);
    });

    it('devrait retourner 404 pour un produit inexistant', async () => {
      await request(app.getHttpServer())
        .delete('/products/999999')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(404);
    });

    it('devrait échouer sans authentification', async () => {
      await request(app.getHttpServer())
        .delete(`/products/${productId}`)
        .expect(401);
    });
  });
});
