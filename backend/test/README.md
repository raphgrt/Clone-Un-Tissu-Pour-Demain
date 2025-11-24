# Tests E2E Backend

Ce dossier contient tous les tests end-to-end (e2e) pour l'application backend NestJS.

## 📁 Structure des tests

```
backend/test/
├── app.e2e-spec.ts          # Test de base de l'application
├── auth.e2e-spec.ts          # Tests d'authentification
├── users.e2e-spec.ts         # Tests utilisateurs
├── events.e2e-spec.ts        # Tests événements
├── friends.e2e-spec.ts       # Tests amis
├── roles.e2e-spec.ts         # Tests rôles
├── products.e2e-spec.ts      # Tests produits (boutique)
├── orders.e2e-spec.ts        # Tests commandes (boutique)
└── jest-e2e.json             # Configuration Jest pour les tests e2e
```

## 🧪 Modules testés

### 1. **Auth** (`auth.e2e-spec.ts`)
Tests d'authentification et de gestion de session.

**Endpoints testés :**
- `POST /auth/register` - Inscription (13 cas)
- `POST /auth/login` - Connexion (5 cas)
- Validation de token (3 cas)

**Scénarios couverts :**
- ✅ Inscription avec données valides
- ✅ Validation des emails, usernames, mots de passe
- ✅ Gestion des doublons
- ✅ Connexion réussie et échouée
- ✅ Utilisation du token JWT
- ✅ Gestion des erreurs de validation

**Total : 21 tests**

---

### 2. **Users** (`users.e2e-spec.ts`)
Tests de gestion des utilisateurs et profils.

**Endpoints testés :**
- `GET /users/me` - Profil actuel (2 cas)
- `POST /users` - Création d'utilisateur (3 cas)
- `GET /users` - Liste des utilisateurs (3 cas)
- `GET /users/:id` - Détails utilisateur (4 cas)
- `GET /users/profile/:id` - Profil public (2 cas)
- `PATCH /users/:id` - Mise à jour profil (5 cas)
- `DELETE /users/:id` - Suppression (4 cas)
- `GET /users/:id/permissions` - Permissions (4 cas)

**Scénarios couverts :**
- ✅ Accès au profil personnel
- ✅ Permissions admin/modérateur/membre
- ✅ Création et modification de profils
- ✅ Gestion de la visibilité
- ✅ Suppression sécurisée
- ✅ Récupération des permissions

**Total : 27 tests**

---

### 3. **Events** (`events.e2e-spec.ts`)
Tests de gestion des événements.

**Endpoints testés :**
- `POST /events` - Création (5 cas)
- `GET /events` - Liste (2 cas)
- `GET /events/:id` - Détails (2 cas)
- `PATCH /events/:id` - Mise à jour (4 cas)
- `POST /events/:id/join` - Rejoindre (4 cas)
- `DELETE /events/:id/leave` - Quitter (3 cas)
- `DELETE /events/:id` - Suppression (4 cas)

**Scénarios couverts :**
- ✅ Création d'événements publics/privés/obligatoires
- ✅ Filtrage par visibilité
- ✅ Participation aux événements
- ✅ Permissions créateur/admin
- ✅ Dates et lieux
- ✅ Capacité maximale

**Total : 24 tests**

---

### 4. **Friends** (`friends.e2e-spec.ts`)
Tests du système d'amitié.

**Endpoints testés :**
- `POST /friends/request` - Demande d'ami (7 cas)
- `GET /friends/requests/received` - Demandes reçues (4 cas)
- `GET /friends/requests/sent` - Demandes envoyées (3 cas)
- `PATCH /friends/request/:id` - Répondre (5 cas)
- `GET /friends` - Liste d'amis (3 cas)
- `GET /friends/check/:userId` - Vérifier amitié (3 cas)
- `DELETE /friends/:friendId` - Supprimer ami (3 cas)

**Scénarios couverts :**
- ✅ Envoi de demandes d'ami
- ✅ Messages personnalisés
- ✅ Acceptation/refus de demandes
- ✅ Gestion des statuts (PENDING, ACCEPTED, DECLINED, BLOCKED)
- ✅ Liste des amis
- ✅ Suppression d'amitié
- ✅ Vérification de relation

**Total : 28 tests**

---

### 5. **Roles** (`roles.e2e-spec.ts`)
Tests du système de rôles et permissions.

**Endpoints testés :**
- `POST /roles` - Création (6 cas)
- `GET /roles` - Liste (4 cas)
- `GET /roles/:id` - Détails (5 cas)
- `PATCH /roles/:id` - Mise à jour (5 cas)
- `POST /roles/assign` - Assignation (7 cas)
- `DELETE /roles/:id` - Suppression (4 cas)

**Scénarios couverts :**
- ✅ Création de rôles personnalisés
- ✅ Couleurs et positions
- ✅ Permissions par bitfield
- ✅ Assignation à des utilisateurs
- ✅ Permissions admin/modérateur
- ✅ Gestion des doublons
- ✅ Suppression sécurisée

**Total : 31 tests**

---

### 6. **Products** (`products.e2e-spec.ts`)
Tests de gestion des produits de la boutique.

**Endpoints testés :**
- `POST /products` - Création (5 cas)
- `GET /products/public` - Liste publique (5 cas)
- `GET /products/public/:id` - Détail public (2 cas)
- `GET /products` - Liste admin (3 cas)
- `GET /products/stats` - Statistiques (2 cas)
- `PATCH /products/:id` - Mise à jour (4 cas)
- `PATCH /products/:id/sold` - Marquer vendu (3 cas)
- `DELETE /products/:id` - Suppression (3 cas)

**Scénarios couverts :**
- ✅ Création avec validation complète
- ✅ Filtres (catégorie, featured, asso, restored)
- ✅ Accès public vs admin
- ✅ Statistiques (total, disponibles, vendus, revenus)
- ✅ Mise à jour partielle/complète
- ✅ Marquage vendu avec date
- ✅ Suppression sécurisée

**Total : 27 tests**

---

### 7. **Orders** (`orders.e2e-spec.ts`)
Tests de gestion des commandes.

**Endpoints testés :**
- `POST /orders` - Création (4 cas)
- `GET /orders/number/:orderNumber` - Suivi (2 cas)
- `GET /orders` - Liste admin (3 cas)
- `GET /orders/stats` - Statistiques (2 cas)
- `GET /orders/:id` - Détails (3 cas)
- `PATCH /orders/:id/status` - Mise à jour statut (5 cas)
- `DELETE /orders/:id` - Annulation (3 cas)
- `GET /orders/my` - Mes commandes (2 cas)

**Scénarios couverts :**
- ✅ Création commande publique
- ✅ Validation des produits
- ✅ Génération numéro (CMD-YYYYMM-XXXX)
- ✅ Suivi par numéro
- ✅ Changement de statut (PENDING, PAID, PROCESSING, SHIPPED, DELIVERED, CANCELLED)
- ✅ Marquage automatique produits vendus
- ✅ Annulation avec remise en vente
- ✅ Statistiques et revenus

**Total : 24 tests**

---

## 📊 Statistiques globales

| Module | Fichier | Tests | Endpoints | Lignes |
|--------|---------|-------|-----------|--------|
| Auth | `auth.e2e-spec.ts` | 21 | 2 | ~250 |
| Users | `users.e2e-spec.ts` | 27 | 8 | ~330 |
| Events | `events.e2e-spec.ts` | 24 | 7 | ~320 |
| Friends | `friends.e2e-spec.ts` | 28 | 7 | ~380 |
| Roles | `roles.e2e-spec.ts` | 31 | 6 | ~420 |
| Products | `products.e2e-spec.ts` | 27 | 8 | ~400 |
| Orders | `orders.e2e-spec.ts` | 24 | 8 | ~450 |
| **TOTAL** | **7 fichiers** | **182 tests** | **46 endpoints** | **~2550 lignes** |

## 🚀 Exécution des tests

### Tous les tests
```bash
cd backend
npm run test:e2e
```

### Un fichier spécifique
```bash
npm run test:e2e -- auth.e2e-spec.ts
npm run test:e2e -- users.e2e-spec.ts
npm run test:e2e -- events.e2e-spec.ts
npm run test:e2e -- friends.e2e-spec.ts
npm run test:e2e -- roles.e2e-spec.ts
npm run test:e2e -- products.e2e-spec.ts
npm run test:e2e -- orders.e2e-spec.ts
```

### Mode watch (développement)
```bash
npm run test:e2e -- --watch
```

### Avec couverture de code
```bash
npm run test:e2e -- --coverage
```

## ⚙️ Configuration

Les tests utilisent :
- **Jest** comme framework de test
- **Supertest** pour les requêtes HTTP
- **Prisma** pour la base de données de test
- **ValidationPipe** pour la validation

Configuration dans `jest-e2e.json` :
```json
{
  "moduleFileExtensions": ["js", "json", "ts"],
  "rootDir": ".",
  "testEnvironment": "node",
  "testRegex": ".e2e-spec.ts$",
  "transform": {
    "^.+\\.(t|j)s$": "ts-jest"
  }
}
```

## 🔧 Structure d'un test

Chaque fichier de test suit cette structure :

```typescript
describe('Module (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let token: string;

  beforeAll(async () => {
    // Setup de l'application
    // Création des utilisateurs de test
    // Obtention des tokens
  });

  afterAll(async () => {
    // Nettoyage
    await app.close();
  });

  describe('GET /endpoint', () => {
    it('devrait réussir avec...', async () => {
      const response = await request(app.getHttpServer())
        .get('/endpoint')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(response.body).toMatchObject({...});
    });

    it('devrait échouer si...', async () => {
      await request(app.getHttpServer())
        .get('/endpoint')
        .expect(401);
    });
  });
});
```

## 🎯 Bonnes pratiques

### 1. **Isolation des tests**
- Chaque test nettoie ses données avant/après
- Utilisation de `@...test.com` pour les emails de test
- Pas de dépendances entre fichiers de test

### 2. **Données de test**
- Création d'utilisateurs spécifiques (admin, modérateur, membre)
- Tokens séparés pour chaque utilisateur
- Nettoyage systématique des données créées

### 3. **Assertions complètes**
- Vérification des codes HTTP
- Vérification du contenu de la réponse
- Tests positifs ET négatifs
- Tests des permissions

### 4. **Couverture**
- Tests de tous les endpoints
- Tests de tous les cas d'erreur
- Tests des permissions
- Tests de validation

## 🐛 Débogage

### Voir les logs détaillés
```bash
npm run test:e2e -- --verbose
```

### Exécuter un seul test
```typescript
it.only('devrait...', async () => {
  // Ce test sera le seul exécuté
});
```

### Ignorer un test temporairement
```typescript
it.skip('devrait...', async () => {
  // Ce test sera ignoré
});
```

### Logs dans les tests
```typescript
console.log('Response:', response.body);
console.log('Status:', response.status);
```

## 📝 Ajout de nouveaux tests

Pour ajouter des tests pour un nouveau module :

1. **Créer le fichier** : `backend/test/module.e2e-spec.ts`

2. **Structure de base** :
```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { agent as request } from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/database/prisma.service';

describe('Module (e2e)', () => {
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
  });

  afterAll(async () => {
    await app.close();
  });

  // Vos tests ici
});
```

3. **Ajouter les tests** pour chaque endpoint

4. **Mettre à jour ce README** avec les statistiques

## ✅ Checklist avant commit

- [ ] Tous les tests passent (`npm run test:e2e`)
- [ ] Pas de tests ignorés (`it.skip` ou `.only`)
- [ ] Couverture acceptable (>80%)
- [ ] Documentation à jour
- [ ] Pas de données sensibles en dur
- [ ] Nettoyage des données de test

## 🔗 Liens utiles

- [Documentation NestJS Testing](https://docs.nestjs.com/fundamentals/testing)
- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [Supertest Documentation](https://github.com/visionmedia/supertest)
- [Prisma Testing](https://www.prisma.io/docs/guides/testing)

---

**Dernière mise à jour :** 17 octobre 2025  
**Mainteneur :** Équipe Backend
