# 🚀 Guide de Déploiement Docker - Un Tissu Pour Demain

## Table des Matières

- [Vue d'ensemble](#vue-densemble)
- [Environnements](#environnements)
- [Configuration](#configuration)
- [Déploiement Local (Développement)](#déploiement-local-développement)
- [Déploiement Production](#déploiement-production)
- [Gestion des Images Docker](#gestion-des-images-docker)
- [Maintenance](#maintenance)
- [Troubleshooting](#troubleshooting)
- [Sécurité](#sécurité)

## Vue d'ensemble

Le projet utilise **Docker Compose** pour orchestrer tous les services de l'application. Trois configurations sont disponibles :

| Fichier | Environnement | Description |
|---------|---------------|-------------|
| `docker-compose.yml` | **Développement** | Hot-reload, volumes montés, Adminer |
| `docker-compose.prod.yml` | **Production Build** | Build local des images |
| `docker-compose.deploy.yml` | **Production Deploy** | Images depuis GHCR |

### Architecture des Services

```
┌─────────────────────────────────────────────────────────┐
│                     Docker Network                       │
│                   (untissu_network)                      │
│                                                          │
│  ┌──────────┐   ┌──────────┐   ┌──────────┐           │
│  │ Frontend │   │ Backend  │   │   NGINX  │           │
│  │ Next.js  │   │  NestJS  │   │  Proxy   │           │
│  │  :3000   │   │  :3001   │   │ :80,:443 │           │
│  └────┬─────┘   └────┬─────┘   └─────┬────┘           │
│       │              │               │                  │
│       └──────────────┼───────────────┘                  │
│                      │                                  │
│              ┌───────┼───────┐                          │
│              ↓       ↓       ↓                          │
│       ┌──────────┐ ┌──────┐ ┌────────┐                │
│       │PostgreSQL│ │Redis │ │Uploads │                │
│       │  :5432   │ │:6379 │ │Volume  │                │
│       └──────────┘ └──────┘ └────────┘                │
└─────────────────────────────────────────────────────────┘
```

## Environnements

### Développement (`docker-compose.yml`)

**Caractéristiques** :
- ✅ Hot-reload activé (volumes montés)
- ✅ Adminer pour gérer la DB
- ✅ Ports exposés directement
- ✅ Build target: `development`
- ✅ Variables d'environnement en clair

**Services** :
- Frontend (3000) avec `npm run dev`
- Backend (3001) avec `npm run start:dev`
- PostgreSQL (5432)
- Redis (6379)
- Adminer (8081)

### Production Build (`docker-compose.prod.yml`)

**Caractéristiques** :
- 🏗️ Build local des images
- 🔒 Pas de volumes de code montés
- 🚀 Build target: `production`
- 🔐 Variables d'environnement depuis `.env`
- ⚡ Code optimisé et compilé

**Services** :
- Frontend (3000) avec `npm start`
- Backend (3001) avec `node dist/main`
- PostgreSQL (5432)
- Redis (6379) avec authentification

### Production Deploy (`docker-compose.deploy.yml`)

**Caractéristiques** :
- 📦 Images pré-buildées depuis GHCR
- 🔄 Restart automatique
- 💪 Health checks activés
- 🌐 NGINX reverse proxy
- 📊 Logging et monitoring

**Services** :
- Frontend depuis `ghcr.io/.../frontend:tag`
- Backend depuis `ghcr.io/.../backend:tag`
- PostgreSQL (persistant)
- Redis (persistant)
- NGINX (80, 443)

## Configuration

### Variables d'Environnement

#### Développement (`.env` ou inline)

```bash
# Base de données
POSTGRES_DB=untissu_db
POSTGRES_USER=untissu_user
POSTGRES_PASSWORD=untissu_password

# Backend
DATABASE_URL=postgresql://untissu_user:untissu_password@postgres:5432/untissu_db?schema=public
JWT_SECRET=your-dev-jwt-secret
NODE_ENV=development

# Frontend
NEXT_PUBLIC_API_URL=http://localhost:3001
```

#### Production (`.env.prod`)

```bash
# GitHub Container Registry
GITHUB_REPOSITORY=raphgrt/25001-un-tissu-pour-demain
IMAGE_TAG=1.0.0

# Base de données (CHANGEZ CES VALEURS!)
POSTGRES_DB=untissu_db
POSTGRES_USER=untissu_user
POSTGRES_PASSWORD=CHANGEZ_MOI_PRODUCTION_PASSWORD_FORT

# Redis
REDIS_PASSWORD=CHANGEZ_MOI_REDIS_PASSWORD_FORT

# Backend
DATABASE_URL=postgresql://untissu_user:CHANGEZ_MOI@postgres:5432/untissu_db?schema=public
JWT_SECRET=CHANGEZ_MOI_JWT_SECRET_SUPER_SECURISE_64_CHARS
NODE_ENV=production

# Frontend
NEXT_PUBLIC_API_URL=https://api.votredomaine.com
FRONTEND_URL=https://votredomaine.com

# Ports (optionnel)
BACKEND_PORT=3001
FRONTEND_PORT=3000
```

### Générer des Secrets Sécurisés

```bash
# JWT Secret (64 caractères)
openssl rand -base64 64 | tr -d '\n'

# Mots de passe
openssl rand -base64 32 | tr -d '\n'

# Ou avec Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## Déploiement Local (Développement)

### 1. Première Installation

```bash
# Cloner le projet
git clone git@github.com:raphgrt/25001-Un-Tissu-Pour-Demain.git
cd Site

# Démarrer tous les services
docker-compose up -d

# Attendre que PostgreSQL soit prêt
docker-compose logs -f postgres
# Attendre "database system is ready to accept connections"

# Initialiser la base de données
docker-compose exec backend npx prisma migrate deploy
docker-compose exec backend npx prisma db seed

# Vérifier que tout fonctionne
docker-compose ps
```

### 2. Accéder aux Services

```bash
# Frontend
open http://localhost:3000

# Backend API
curl http://localhost:3001/health

# Adminer (DB Management)
open http://localhost:8081
# Serveur: postgres
# Utilisateur: untissu_user
# Mot de passe: untissu_password
# Base: untissu_db
```

### 3. Développement Quotidien

```bash
# Démarrer
docker-compose up -d

# Voir les logs
docker-compose logs -f

# Logs d'un service spécifique
docker-compose logs -f backend
docker-compose logs -f frontend

# Redémarrer un service
docker-compose restart backend

# Rebuild après modif du Dockerfile
docker-compose build backend
docker-compose up -d backend

# Arrêter
docker-compose down

# Arrêter et supprimer les volumes (⚠️ perte de données)
docker-compose down -v
```

### 4. Commandes Base de Données

```bash
# Créer une migration
docker-compose exec backend npx prisma migrate dev --name ma_migration

# Appliquer les migrations
docker-compose exec backend npx prisma migrate deploy

# Regénérer le client Prisma
docker-compose exec backend npx prisma generate

# Ouvrir Prisma Studio
docker-compose exec backend npx prisma studio
# Puis ouvrir http://localhost:5555

# Seed de la base
docker-compose exec backend npx prisma db seed

# Réinitialiser la base (⚠️)
docker-compose exec backend npx prisma migrate reset
```

### 5. Tests

```bash
# Tests unitaires backend
docker-compose exec backend npm test

# Tests E2E backend
docker-compose exec backend npm run test:e2e

# Tests avec coverage
docker-compose exec backend npm run test:cov

# Tests frontend
docker-compose exec frontend npm test
```

## Déploiement Production

### Option 1 : Build Local (docker-compose.prod.yml)

Utilisez cette méthode si vous buildez directement sur le serveur.

```bash
# 1. Créer le fichier .env.prod
cat > .env.prod << 'EOF'
POSTGRES_DB=untissu_db
POSTGRES_USER=untissu_user
POSTGRES_PASSWORD=SUPER_SECRET_PASSWORD
REDIS_PASSWORD=REDIS_SECRET_PASSWORD
JWT_SECRET=JWT_SUPER_SECRET_64_CHARACTERS_LONG_STRING
NODE_ENV=production
NEXT_PUBLIC_API_URL=https://api.votredomaine.com
FRONTEND_URL=https://votredomaine.com
EOF

# 2. Charger les variables
export $(cat .env.prod | xargs)

# 3. Build les images
docker-compose -f docker-compose.prod.yml build

# 4. Démarrer
docker-compose -f docker-compose.prod.yml up -d

# 5. Initialiser la base
docker-compose -f docker-compose.prod.yml exec backend npx prisma migrate deploy

# 6. Vérifier
docker-compose -f docker-compose.prod.yml ps
docker-compose -f docker-compose.prod.yml logs -f
```

### Option 2 : Déploiement depuis GHCR (docker-compose.deploy.yml)

Utilisez cette méthode pour déployer des images pré-buildées depuis GitHub Container Registry.

```bash
# 1. Créer le fichier .env.prod
cat > .env.prod << 'EOF'
# Registry
GITHUB_REPOSITORY=raphgrt/25001-un-tissu-pour-demain
IMAGE_TAG=1.0.0

# Base de données
POSTGRES_DB=untissu_db
POSTGRES_USER=untissu_user
POSTGRES_PASSWORD=SUPER_SECRET_PASSWORD

# Redis
REDIS_PASSWORD=REDIS_SECRET_PASSWORD

# Backend
JWT_SECRET=JWT_SUPER_SECRET_64_CHARACTERS_LONG
NODE_ENV=production

# Frontend
NEXT_PUBLIC_API_URL=https://api.votredomaine.com
FRONTEND_URL=https://votredomaine.com

# Ports
BACKEND_PORT=3001
FRONTEND_PORT=3000
EOF

# 2. (Optionnel) S'authentifier à GHCR si les images sont privées
echo $GITHUB_TOKEN | docker login ghcr.io -u USERNAME --password-stdin

# 3. Utiliser le script de déploiement
chmod +x scripts/deploy.sh
./scripts/deploy.sh v1.0.0

# OU manuellement :

# Charger les variables
export $(cat .env.prod | xargs)

# Pull les images
docker-compose -f docker-compose.deploy.yml pull

# Démarrer
docker-compose -f docker-compose.deploy.yml up -d

# Attendre que les services soient healthy
sleep 30

# Migrations
docker-compose -f docker-compose.deploy.yml exec -T backend npx prisma migrate deploy

# Vérifier
docker-compose -f docker-compose.deploy.yml ps
```

### Script de Déploiement Automatique

Le fichier `scripts/deploy.sh` automatise le processus :

```bash
# Déployer une version spécifique
./scripts/deploy.sh v1.2.0

# Le script fait :
# 1. Charge .env.prod
# 2. Vérifie l'authentification Docker
# 3. Arrête les anciens conteneurs
# 4. Pull les nouvelles images
# 5. Démarre les nouveaux conteneurs
# 6. Applique les migrations
# 7. Vérifie la santé des services
```

### Health Checks

Les services incluent des health checks automatiques :

```bash
# Vérifier la santé des conteneurs
docker-compose -f docker-compose.deploy.yml ps

# Backend health endpoint
curl http://localhost:3001/health
# Devrait retourner: {"status":"ok"}

# Frontend
curl http://localhost:3000

# PostgreSQL
docker-compose exec postgres pg_isready -U untissu_user -d untissu_db

# Redis
docker-compose exec redis redis-cli --raw incr ping
```

## Gestion des Images Docker

### Build des Images

```bash
# Build backend
docker build -t untissu-backend:latest ./backend

# Build frontend
docker build -t untissu-frontend:latest ./frontend

# Build avec tag spécifique
docker build -t untissu-backend:v1.0.0 ./backend

# Build multi-plateforme (ARM + x86)
docker buildx build --platform linux/amd64,linux/arm64 -t untissu-backend:latest ./backend
```

### Tag et Push vers GHCR

```bash
# Login à GHCR
echo $GITHUB_TOKEN | docker login ghcr.io -u USERNAME --password-stdin

# Tag les images
docker tag untissu-backend:latest ghcr.io/raphgrt/25001-un-tissu-pour-demain/backend:v1.0.0
docker tag untissu-frontend:latest ghcr.io/raphgrt/25001-un-tissu-pour-demain/frontend:v1.0.0

# Push
docker push ghcr.io/raphgrt/25001-un-tissu-pour-demain/backend:v1.0.0
docker push ghcr.io/raphgrt/25001-un-tissu-pour-demain/frontend:v1.0.0

# Tag latest
docker tag untissu-backend:latest ghcr.io/raphgrt/25001-un-tissu-pour-demain/backend:latest
docker push ghcr.io/raphgrt/25001-un-tissu-pour-demain/backend:latest
```

### Pull des Images

```bash
# Pull depuis GHCR
docker pull ghcr.io/raphgrt/25001-un-tissu-pour-demain/backend:v1.0.0
docker pull ghcr.io/raphgrt/25001-un-tissu-pour-demain/frontend:v1.0.0

# Vérifier qu'une image existe
docker manifest inspect ghcr.io/raphgrt/25001-un-tissu-pour-demain/backend:v1.0.0
```

## Maintenance

### Backups Base de Données

```bash
# Créer un backup
docker-compose exec postgres pg_dump -U untissu_user untissu_db > backup_$(date +%Y%m%d_%H%M%S).sql

# Avec le script
./scripts/backup-db.sh

# Backup avec compression
docker-compose exec postgres pg_dump -U untissu_user untissu_db | gzip > backup.sql.gz

# Backup automatique quotidien (crontab)
0 2 * * * cd /opt/untissu && ./scripts/backup-db.sh
```

### Restaurer un Backup

```bash
# Restaurer depuis un fichier
docker-compose exec -T postgres psql -U untissu_user untissu_db < backup.sql

# Avec compression
gunzip -c backup.sql.gz | docker-compose exec -T postgres psql -U untissu_user untissu_db

# Avec le script
./scripts/restore-db.sh backup.sql
```

### Logs

```bash
# Voir tous les logs
docker-compose logs -f

# Logs avec timestamps
docker-compose logs -f --timestamps

# Dernières 100 lignes
docker-compose logs --tail=100

# Logs d'un service spécifique
docker-compose logs -f backend

# Sauvegarder les logs
docker-compose logs --no-color > logs_$(date +%Y%m%d).txt
```

### Monitoring des Ressources

```bash
# Stats en temps réel
docker stats

# Stats d'un conteneur spécifique
docker stats untissu_backend

# Espace disque Docker
docker system df

# Détails des volumes
docker volume ls
docker volume inspect untissu_postgres_data
```

### Nettoyage

```bash
# Nettoyer les images inutilisées
docker image prune -a

# Nettoyer les volumes inutilisés (⚠️ attention)
docker volume prune

# Nettoyer tout (⚠️⚠️⚠️)
docker system prune -a --volumes

# Supprimer les conteneurs arrêtés
docker container prune

# Supprimer les réseaux inutilisés
docker network prune
```

### Mise à Jour

```bash
# 1. Backup de la base
./scripts/backup-db.sh

# 2. Arrêter les services
docker-compose -f docker-compose.deploy.yml down

# 3. Mettre à jour le tag dans .env.prod
sed -i 's/IMAGE_TAG=1.0.0/IMAGE_TAG=1.1.0/' .env.prod

# 4. Redéployer
./scripts/deploy.sh v1.1.0

# 5. Vérifier
docker-compose -f docker-compose.deploy.yml ps
docker-compose -f docker-compose.deploy.yml logs -f
```

### Rollback

En cas de problème après une mise à jour :

```bash
# 1. Arrêter les services
docker-compose -f docker-compose.deploy.yml down

# 2. Revenir à l'ancienne version
sed -i 's/IMAGE_TAG=1.1.0/IMAGE_TAG=1.0.0/' .env.prod

# 3. Redéployer
./scripts/deploy.sh v1.0.0

# 4. (Si nécessaire) Restaurer la base
./scripts/restore-db.sh backup_before_1.1.0.sql
```

## Troubleshooting

### Les Conteneurs ne Démarrent Pas

```bash
# Vérifier les logs
docker-compose logs backend
docker-compose logs frontend
docker-compose logs postgres

# Vérifier l'état des conteneurs
docker-compose ps

# Vérifier les health checks
docker inspect untissu_backend | grep -A 10 Health

# Rebuild sans cache
docker-compose build --no-cache backend
docker-compose up -d backend
```

### Erreurs de Base de Données

```bash
# Vérifier que PostgreSQL est prêt
docker-compose exec postgres pg_isready

# Se connecter à la base
docker-compose exec postgres psql -U untissu_user -d untissu_db

# Vérifier les migrations
docker-compose exec backend npx prisma migrate status

# Réappliquer les migrations
docker-compose exec backend npx prisma migrate deploy

# Reset complet (⚠️ perte de données)
docker-compose exec backend npx prisma migrate reset
```

### Problèmes de Connexion Backend/Frontend

```bash
# Vérifier que le backend répond
curl http://localhost:3001/health

# Vérifier les variables d'environnement
docker-compose exec frontend env | grep API_URL
docker-compose exec backend env | grep DATABASE_URL

# Vérifier le réseau Docker
docker network inspect untissu_network

# Test de connexion depuis le frontend
docker-compose exec frontend sh
# Dans le conteneur :
wget -O- http://backend:3000/health
```

### Images Docker Introuvables

```bash
# Vérifier l'authentification GHCR
docker login ghcr.io

# Vérifier que l'image existe
docker manifest inspect ghcr.io/raphgrt/25001-un-tissu-pour-demain/backend:v1.0.0

# Lister les tags disponibles (via GitHub)
# https://github.com/raphgrt/25001-Un-Tissu-Pour-Demain/pkgs/container/25001-un-tissu-pour-demain%2Fbackend

# Pull manuel
docker pull ghcr.io/raphgrt/25001-un-tissu-pour-demain/backend:v1.0.0
```

### Performance Lente

```bash
# Vérifier les ressources
docker stats

# Vérifier l'espace disque
df -h
docker system df

# Nettoyer
docker system prune -a

# Vérifier les logs pour erreurs
docker-compose logs backend | grep -i error

# Augmenter les ressources Docker
# Docker Desktop → Preferences → Resources
# Augmenter CPU et RAM
```

## Sécurité

### Bonnes Pratiques

✅ **Secrets** :
- Ne jamais commit les fichiers `.env` ou `.env.prod`
- Utiliser des secrets forts (64+ caractères)
- Changer les secrets par défaut en production

✅ **Réseau** :
- N'exposer que les ports nécessaires
- Utiliser NGINX comme reverse proxy
- Activer SSL/TLS avec Let's Encrypt

✅ **Images Docker** :
- Utiliser des images officielles Alpine
- Mettre à jour régulièrement les images de base
- Scanner les vulnérabilités (`docker scan`)

✅ **Base de Données** :
- Backups réguliers automatisés
- Utiliser des utilisateurs dédiés (pas de superuser)
- Chiffrer les données sensibles

✅ **Logs** :
- Ne pas logger de données sensibles
- Rotation des logs
- Monitoring des erreurs

### Checklist Sécurité Production

- [ ] Secrets changés (JWT, DB, Redis)
- [ ] Firewall configuré (UFW, iptables)
- [ ] SSL/TLS activé
- [ ] Backups automatiques configurés
- [ ] Monitoring et alertes configurés
- [ ] Rate limiting activé
- [ ] CORS configuré correctement
- [ ] Headers de sécurité HTTP activés
- [ ] Images Docker à jour
- [ ] Logs sécurisés

### Commandes Utiles Sécurité

```bash
# Scanner une image pour vulnérabilités
docker scan ghcr.io/raphgrt/25001-un-tissu-pour-demain/backend:v1.0.0

# Vérifier les ports exposés
docker-compose ps
netstat -tulpn | grep docker

# Vérifier les permissions
ls -la .env.prod
# Devrait être 600 (rw--------)
chmod 600 .env.prod

# Auditer les conteneurs
docker inspect untissu_backend | grep -i security
```

## Ressources

### Documentation

- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [Docker Best Practices](https://docs.docker.com/develop/dev-best-practices/)
- [PostgreSQL Docker Image](https://hub.docker.com/_/postgres)
- [Redis Docker Image](https://hub.docker.com/_/redis)
- [NGINX Docker Image](https://hub.docker.com/_/nginx)

### Outils

- [Docker Desktop](https://www.docker.com/products/docker-desktop)
- [Portainer](https://www.portainer.io/) : UI pour gérer Docker
- [Dozzle](https://dozzle.dev/) : Log viewer en temps réel
- [Watchtower](https://containrrr.dev/watchtower/) : Mises à jour auto

### Commandes Rapides

```bash
# Démarrage rapide dev
docker-compose up -d

# Déploiement production
./scripts/deploy.sh v1.0.0

# Backup DB
./scripts/backup-db.sh

# Voir les logs
docker-compose logs -f

# Stats
docker stats

# Nettoyage
docker system prune -a
```

---

**Dernière mise à jour** : 24 novembre 2025
