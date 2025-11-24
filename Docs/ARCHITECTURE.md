# 🏗️ Architecture Technique - Un Tissu Pour Demain

## Table des Matières

- [Vue d'ensemble](#vue-densemble)
- [Architecture Système](#architecture-système)
- [Stack Technique](#stack-technique)
- [Architecture Backend](#architecture-backend)
- [Architecture Frontend](#architecture-frontend)
- [Base de Données](#base-de-données)
- [Sécurité](#sécurité)
- [Performance](#performance)
- [Infrastructure Docker](#infrastructure-docker)

## Vue d'ensemble

**Un Tissu Pour Demain** est une plateforme web complète de gestion d'association construite avec une architecture moderne séparant le frontend (Next.js) du backend (NestJS), orchestrée via Docker Compose.

### Principes Architecturaux

- ✅ **Séparation des préoccupations** : Frontend/Backend découplés
- ✅ **API REST** : Communication via HTTP/JSON
- ✅ **Containerisation** : Environnements reproductibles avec Docker
- ✅ **Type Safety** : TypeScript sur toute la stack
- ✅ **Database First** : Prisma ORM avec migrations versionnées
- ✅ **Authentification stateless** : JWT tokens

## Architecture Système

### Vue Générale

```
┌────────────────────────────────────────────────────────────────┐
│                         Client (Browser)                        │
│                    http://localhost:3000                        │
└────────────────────────────┬───────────────────────────────────┘
                             │ HTTP/HTTPS
                             ↓
┌────────────────────────────────────────────────────────────────┐
│                    NGINX (Reverse Proxy)                        │
│  • SSL/TLS Termination                                          │
│  • Rate Limiting                                                │
│  • Static Files Caching                                         │
│  • Load Balancing (future)                                      │
└──────────────┬─────────────────────────────┬───────────────────┘
               │                             │
               ↓                             ↓
┌──────────────────────────┐      ┌─────────────────────────────┐
│   Frontend Container     │      │     Backend Container        │
│   Next.js 15 (React)     │      │     NestJS (Node.js)        │
│   Port: 3000            │      │     Port: 3001              │
│   • SSR/SSG             │◄─────┤     • REST API              │
│   • React Components    │      │     • JWT Auth              │
│   • Tailwind CSS        │      │     • Business Logic        │
│   • Client State        │      │     • Validation            │
└──────────────────────────┘      └──────────┬──────────────────┘
                                             │
                          ┌──────────────────┼──────────────────┐
                          ↓                  ↓                  ↓
                 ┌────────────────┐  ┌──────────────┐  ┌──────────────┐
                 │  PostgreSQL 15 │  │    Redis 7   │  │   Uploads    │
                 │  Port: 5432    │  │  Port: 6379  │  │   Volume     │
                 │  • Users       │  │  • Cache     │  │  • Avatars   │
                 │  • Events      │  │  • Sessions  │  │  • Files     │
                 │  • Products    │  │              │  │              │
                 │  • Orders      │  │              │  │              │
                 └────────────────┘  └──────────────┘  └──────────────┘

┌────────────────────────────────────────────────────────────────┐
│                        Adminer (Dev only)                       │
│                    http://localhost:8081                        │
│                    Database Management UI                       │
└────────────────────────────────────────────────────────────────┘
```

### Communication Inter-Services

```
Frontend (3000)  ──► Backend API (3001)      ──► PostgreSQL (5432)
                      │
                      ├──► Redis (6379)
                      │
                      └──► File System (/uploads)
```

## Stack Technique

### Backend

| Composant | Technologie | Version | Rôle |
|-----------|------------|---------|------|
| **Runtime** | Node.js | 20+ | Environnement d'exécution |
| **Framework** | NestJS | 11.x | Framework backend TypeScript |
| **Langage** | TypeScript | 5.7.x | Langage typé |
| **ORM** | Prisma | 6.16.x | Gestion base de données |
| **Database** | PostgreSQL | 15 | Base de données relationnelle |
| **Cache** | Redis | 7 | Cache et sessions |
| **Auth** | Passport + JWT | - | Authentification |
| **Validation** | class-validator | - | Validation des DTOs |
| **Tests** | Jest | 30.x | Tests unitaires et E2E |

### Frontend

| Composant | Technologie | Version | Rôle |
|-----------|------------|---------|------|
| **Framework** | Next.js | 15.x | Framework React SSR/SSG |
| **Langage** | TypeScript | 5.7.x | Langage typé |
| **UI Library** | React | 19.x | Bibliothèque UI |
| **Styling** | Tailwind CSS | 3.x | Utility-first CSS |
| **Components** | shadcn/ui | - | Composants réutilisables |
| **State** | React Hooks | - | Gestion d'état |
| **HTTP Client** | Fetch API | - | Requêtes API |
| **Tests** | Jest + RTL | - | Tests composants |

### Infrastructure

| Composant | Technologie | Rôle |
|-----------|------------|------|
| **Containerisation** | Docker | Isolation des services |
| **Orchestration** | Docker Compose | Gestion multi-conteneurs |
| **Reverse Proxy** | NGINX | Routing et SSL |
| **CI/CD** | GitHub Actions | Automatisation |
| **Registry** | GHCR | Stockage images Docker |

## Architecture Backend

### Structure du Projet

```
backend/
├── src/
│   ├── main.ts                    # Point d'entrée
│   ├── app.module.ts              # Module racine
│   │
│   ├── auth/                      # Module d'authentification
│   │   ├── auth.module.ts
│   │   ├── auth.service.ts        # Logique JWT
│   │   ├── auth.controller.ts     # Endpoints /auth
│   │   ├── guards/                # Guards d'authentification
│   │   └── strategies/            # Passport strategies
│   │
│   ├── users/                     # Module utilisateurs
│   │   ├── users.module.ts
│   │   ├── users.service.ts       # CRUD utilisateurs
│   │   ├── users.controller.ts    # Endpoints /users
│   │   └── dto/                   # DTOs validation
│   │
│   ├── events/                    # Module événements
│   │   ├── events.module.ts
│   │   ├── events.service.ts
│   │   ├── events.controller.ts
│   │   └── dto/
│   │
│   ├── products/                  # Module boutique
│   │   ├── products.module.ts
│   │   ├── products.service.ts
│   │   ├── products.controller.ts
│   │   └── dto/
│   │
│   ├── orders/                    # Module commandes
│   │   ├── orders.module.ts
│   │   ├── orders.service.ts
│   │   ├── orders.controller.ts
│   │   └── dto/
│   │
│   ├── roles/                     # Module rôles/permissions
│   │   ├── roles.module.ts
│   │   ├── roles.service.ts
│   │   ├── roles.controller.ts
│   │   └── decorators/            # Decorators de permissions
│   │
│   ├── friends/                   # Module connexions sociales
│   │   ├── friends.module.ts
│   │   ├── friends.service.ts
│   │   └── friends.controller.ts
│   │
│   ├── common/                    # Code partagé
│   │   ├── decorators/            # Decorators custom
│   │   ├── filters/               # Exception filters
│   │   ├── interceptors/          # Interceptors
│   │   └── pipes/                 # Pipes de validation
│   │
│   ├── config/                    # Configuration
│   │   └── configuration.ts       # Variables d'environnement
│   │
│   └── database/                  # Module database
│       └── prisma.service.ts      # Service Prisma
│
├── prisma/
│   ├── schema.prisma              # Schéma de données
│   ├── migrations/                # Migrations versionnées
│   └── seed.ts                    # Données de test
│
├── test/
│   ├── *.e2e-spec.ts             # Tests E2E
│   └── jest-e2e.json             # Config Jest E2E
│
└── uploads/                       # Fichiers uploadés
    └── avatars/                   # Photos de profil
```

### Architecture en Couches

```
┌─────────────────────────────────────────────────────────────┐
│                    Controllers Layer                         │
│  • HTTP Routing                                             │
│  • Request/Response Handling                                │
│  • Validation via DTOs                                      │
└────────────────────────┬────────────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────────────┐
│                     Services Layer                           │
│  • Business Logic                                           │
│  • Data Manipulation                                        │
│  • Transactions                                             │
└────────────────────────┬────────────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────────────┐
│                   Repositories Layer                         │
│  • Prisma ORM                                               │
│  • Database Queries                                         │
│  • Data Access                                              │
└────────────────────────┬────────────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────────────┐
│                     Database Layer                           │
│  • PostgreSQL                                               │
│  • Redis Cache                                              │
└─────────────────────────────────────────────────────────────┘
```

### Flux de Requête Typique

```
1. Client ──► 2. Controller ──► 3. Guard ──► 4. Service ──► 5. Prisma ──► 6. Database
                                    │
                                    └──► Reject (401/403)
                                    
   Client ◄── Response ◄── Controller ◄── Service ◄── Prisma ◄── Database
```

### Modules NestJS

**App Module** (Racine)
```typescript
@Module({
  imports: [
    AuthModule,      // Authentification
    UsersModule,     // Gestion utilisateurs
    EventsModule,    // Événements
    ProductsModule,  // Boutique
    OrdersModule,    // Commandes
    RolesModule,     // Permissions
    FriendsModule,   // Connexions sociales
  ],
})
export class AppModule {}
```

### Authentification JWT

```
┌──────────┐     1. POST /auth/login      ┌──────────┐
│  Client  │ ──────────────────────────►  │ Backend  │
└──────────┘    {email, password}         └──────────┘
                                                │
                                                │ 2. Verify credentials
                                                │    (bcrypt.compare)
                                                ▼
                                          ┌──────────┐
                                          │ Database │
                                          └──────────┘
                                                │
                                                │ 3. Generate JWT
                                                ▼
┌──────────┐     4. Return token         ┌──────────┐
│  Client  │ ◄──────────────────────────  │ Backend  │
└──────────┘    {access_token: "..."}    └──────────┘
     │
     │ 5. Store token (localStorage/cookie)
     │
     │ 6. Subsequent requests
     │    Authorization: Bearer <token>
     ▼
┌──────────┐                             ┌──────────┐
│  Client  │ ──────────────────────────► │ Backend  │
└──────────┘                             └──────────┘
                                              │
                                              │ 7. Verify & decode JWT
                                              │ 8. Attach user to request
                                              │ 9. Process request
                                              ▼
                                         [Protected Route]
```

### Système de Permissions

```typescript
// Bitfield de permissions (Discord-like)
export enum Permission {
  VIEW_USERS        = 1 << 0,  // 1
  MANAGE_USERS      = 1 << 1,  // 2
  VIEW_EVENTS       = 1 << 2,  // 4
  MANAGE_EVENTS     = 1 << 3,  // 8
  VIEW_PRODUCTS     = 1 << 4,  // 16
  MANAGE_PRODUCTS   = 1 << 5,  // 32
  VIEW_ORDERS       = 1 << 6,  // 64
  MANAGE_ORDERS     = 1 << 7,  // 128
  MANAGE_ROLES      = 1 << 8,  // 256
  ADMINISTRATOR     = 1 << 9,  // 512
}

// Vérification
@RequirePermissions(Permission.MANAGE_EVENTS)
async createEvent() { ... }
```

## Architecture Frontend

### Structure du Projet

```
frontend/
├── src/
│   ├── app/                        # App Router (Next.js 15)
│   │   ├── layout.tsx             # Layout racine
│   │   ├── page.tsx               # Page d'accueil
│   │   │
│   │   ├── (auth)/                # Route group auth
│   │   │   ├── login/
│   │   │   └── register/
│   │   │
│   │   ├── dashboard/             # Dashboard
│   │   │   ├── page.tsx
│   │   │   ├── layout.tsx
│   │   │   └── [sections]/
│   │   │
│   │   ├── events/                # Événements
│   │   │   ├── page.tsx           # Liste
│   │   │   └── [id]/              # Détail
│   │   │
│   │   ├── shop/                  # Boutique
│   │   │   ├── page.tsx
│   │   │   ├── [id]/
│   │   │   └── cart/
│   │   │
│   │   └── profile/               # Profil utilisateur
│   │       └── [id]/
│   │
│   ├── components/                # Composants React
│   │   ├── ui/                    # shadcn/ui components
│   │   │   ├── button.tsx
│   │   │   ├── input.tsx
│   │   │   └── ...
│   │   │
│   │   ├── layout/                # Layout components
│   │   │   ├── Header.tsx
│   │   │   ├── Footer.tsx
│   │   │   └── Sidebar.tsx
│   │   │
│   │   ├── auth/                  # Auth components
│   │   │   ├── LoginForm.tsx
│   │   │   └── RegisterForm.tsx
│   │   │
│   │   ├── events/                # Event components
│   │   │   ├── EventCard.tsx
│   │   │   └── EventList.tsx
│   │   │
│   │   └── shop/                  # Shop components
│   │       ├── ProductCard.tsx
│   │       └── Cart.tsx
│   │
│   ├── lib/                       # Utilitaires
│   │   ├── api.ts                 # Client API
│   │   ├── auth.ts                # Helpers auth
│   │   └── utils.ts               # Fonctions utilitaires
│   │
│   ├── hooks/                     # Custom hooks
│   │   ├── useAuth.ts
│   │   ├── useApi.ts
│   │   └── usePermissions.ts
│   │
│   └── types/                     # Types TypeScript
│       ├── user.ts
│       ├── event.ts
│       └── product.ts
│
├── public/                        # Assets statiques
│   ├── images/
│   └── icons/
│
└── tailwind.config.ts            # Config Tailwind
```

### Patterns de Composants

**Composants Server (RSC)**
```typescript
// app/events/page.tsx
export default async function EventsPage() {
  // Fetch côté serveur
  const events = await getEvents();
  
  return <EventList events={events} />;
}
```

**Composants Client**
```typescript
// components/events/EventCard.tsx
'use client';

export function EventCard({ event }: Props) {
  const [isJoined, setIsJoined] = useState(false);
  
  const handleJoin = async () => {
    await joinEvent(event.id);
    setIsJoined(true);
  };
  
  return (
    <div>
      <h3>{event.title}</h3>
      <button onClick={handleJoin}>Join</button>
    </div>
  );
}
```

### Communication avec l'API

```typescript
// lib/api.ts
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export async function apiCall<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const token = getAuthToken();
  
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      ...options?.headers,
    },
  });
  
  if (!response.ok) throw new Error('API Error');
  
  return response.json();
}
```

## Base de Données

### Schéma Prisma

#### Modèle User (Utilisateur)
```prisma
model User {
  id        Int      @id @default(autoincrement())
  email     String   @unique
  username  String   @unique
  firstName String
  lastName  String
  password  String   // bcrypt hash
  baseRole  BaseRole @default(MEMBER)
  isActive  Boolean  @default(true)
  joinedAt  DateTime @default(now())
  
  // Profil
  bio         String?
  phone       String?
  avatar      String?
  address     String?
  
  // Relations
  events              Event[]
  eventParticipations EventParticipation[]
  orders              Order[]
  userRoles           UserRole[]
  friendships         Friendship[]
  
  @@map("users")
}
```

#### Modèle Event (Événement)
```prisma
model Event {
  id          Int      @id @default(autoincrement())
  title       String
  description String
  startDate   DateTime
  endDate     DateTime
  location    String?
  isMandatory Boolean  @default(false)
  createdAt   DateTime @default(now())
  
  // Relations
  organizer      User                 @relation(fields: [organizerId], references: [id])
  organizerId    Int
  participations EventParticipation[]
  
  @@map("events")
}
```

#### Modèle Product (Produit)
```prisma
model Product {
  id          Int      @id @default(autoincrement())
  name        String
  description String
  price       Decimal  @db.Decimal(10, 2)
  stock       Int
  imageUrl    String?
  category    String?
  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())
  
  // Relations
  orderItems  OrderItem[]
  
  @@map("products")
}
```

### Relations de Base de Données

```
User ──────── 1:N ──────── Order
 │
 ├────────── 1:N ──────── Event
 │
 ├────────── 1:N ──────── EventParticipation
 │
 └────────── N:M ──────── Role (via UserRole)

Event ──────── 1:N ──────── EventParticipation

Order ──────── 1:N ──────── OrderItem ──────── N:1 ──────── Product
```

### Migrations

```bash
# Créer une migration
docker-compose exec backend npx prisma migrate dev --name add_new_field

# Appliquer les migrations (prod)
docker-compose exec backend npx prisma migrate deploy

# Générer le client Prisma
docker-compose exec backend npx prisma generate
```

## Sécurité

### Authentification

- **JWT Tokens** : Stateless authentication
- **Bcrypt** : Hash des mots de passe (salt rounds: 10)
- **Guards NestJS** : Protection des routes
- **Refresh Tokens** : (À implémenter)

### Autorisation

- **Système de rôles** : ADMIN, MODERATOR, MEMBER
- **Permissions granulaires** : Bitfield system
- **Guards custom** : `@RequirePermissions()`
- **RBAC** : Role-Based Access Control

### Protection API

- **CORS** : Configuration stricte
- **Rate Limiting** : Protection DDoS (à implémenter)
- **Validation** : class-validator sur tous les DTOs
- **Sanitization** : Protection XSS
- **SQL Injection** : Prisma prepared statements

### Headers de Sécurité

```typescript
// À implémenter dans main.ts
app.use(helmet({
  contentSecurityPolicy: {...},
  hsts: {...},
  noSniff: true,
  xssFilter: true,
}));
```

## Performance

### Backend

- **Database Indexing** : Index sur les clés fréquentes
- **Query Optimization** : Prisma select, include
- **Pagination** : Limite de résultats
- **Caching** : Redis pour sessions et données fréquentes
- **Compression** : Gzip/Brotli

### Frontend

- **SSR/SSG** : Next.js Server-Side Rendering
- **Code Splitting** : Chargement lazy des composants
- **Image Optimization** : Next.js Image component
- **Prefetching** : Liens et données
- **Caching** : Service Worker (à implémenter)

### Database

- **Indexes** : Sur email, username, foreign keys
- **Connection Pooling** : Prisma connection pool
- **Query Optimization** : EXPLAIN ANALYZE
- **Vacuum** : Maintenance PostgreSQL

## Infrastructure Docker

### Services Docker Compose

```yaml
services:
  # Base de données PostgreSQL
  postgres:
    image: postgres:15-alpine
    ports: ["5432:5432"]
    volumes: [postgres_data:/var/lib/postgresql/data]
    healthcheck: pg_isready
  
  # Backend NestJS
  backend:
    build: ./backend
    ports: ["3001:3000"]
    volumes: 
      - ./backend:/app          # Hot-reload dev
      - /app/node_modules       # Isolation
    depends_on: [postgres]
  
  # Frontend Next.js
  frontend:
    build: ./frontend
    ports: ["3000:3000"]
    volumes:
      - ./frontend:/app         # Hot-reload dev
      - /app/node_modules
    depends_on: [backend]
  
  # Cache Redis
  redis:
    image: redis:7-alpine
    ports: ["6379:6379"]
  
  # Admin DB (dev only)
  adminer:
    image: adminer:4.8.1
    ports: ["8081:8080"]
```

### Volumes

- **postgres_data** : Données PostgreSQL persistantes
- **redis_data** : Cache Redis persistant
- **uploads_data** : Fichiers uploadés

### Networks

- **untissu_network** : Bridge network pour inter-communication

### Multi-Stage Builds

```dockerfile
# Backend Dockerfile
FROM node:20-alpine AS development
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
CMD ["npm", "run", "start:dev"]

FROM node:20-alpine AS production
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
CMD ["node", "dist/main"]
```

### Santé des Services

```bash
# Health checks
curl http://localhost:3001/health  # Backend
curl http://localhost:3000         # Frontend
docker-compose ps                  # Status
```

## Monitoring et Logs

### Logs

```bash
# Tous les services
docker-compose logs -f

# Service spécifique
docker-compose logs -f backend

# Avec timestamps
docker-compose logs -f --timestamps
```

### Métriques

```bash
# Ressources
docker stats

# Espace disque
docker system df

# Processus
docker-compose top
```

## Évolution Future

### Court Terme

- [ ] Système de notifications en temps réel (WebSockets)
- [ ] Upload de fichiers optimisé
- [ ] Système de cache avancé (Redis)
- [ ] Rate limiting API
- [ ] Logs centralisés

### Moyen Terme

- [ ] Application mobile (React Native)
- [ ] API GraphQL
- [ ] Microservices architecture
- [ ] Kubernetes deployment
- [ ] Monitoring (Prometheus + Grafana)

### Long Terme

- [ ] Multi-tenancy
- [ ] Internationalisation (i18n)
- [ ] Analytics dashboard
- [ ] Machine Learning features
- [ ] Webhooks system

## Ressources

### Documentation

- [NestJS Documentation](https://docs.nestjs.com/)
- [Next.js Documentation](https://nextjs.org/docs)
- [Prisma Documentation](https://www.prisma.io/docs)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Docker Documentation](https://docs.docker.com/)

### Outils

- [Prisma Studio](https://www.prisma.io/studio) : GUI pour la base de données
- [Adminer](https://www.adminer.org/) : Interface web PostgreSQL
- [Postman](https://www.postman.com/) : Test API
- [Docker Desktop](https://www.docker.com/products/docker-desktop)

---

**Dernière mise à jour** : 24 novembre 2025
