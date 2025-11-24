# 🎯 Un Tissu Pour Demain

Plateforme complète de gestion d'association avec système de boutique, événements, et gestion des membres.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

## 📋 Table des Matières

- [Fonctionnalités](#-fonctionnalités)
- [Stack Technique](#-stack-technique)
- [Démarrage Rapide](#-démarrage-rapide)
- [Développement](#-développement)
- [Déploiement](#-déploiement)
- [Documentation](#-documentation)
- [Commandes Utiles](#-commandes-utiles)
- [Architecture](#-architecture)
- [Contribution](#-contribution)
- [Licence](#-licence)

## ✨ Fonctionnalités

### 🛒 Boutique
- Gestion des produits et créations
- Système de commandes
- Gestion des stocks
- Historique des achats

### 📅 Événements
- Création et gestion d'événements
- Système d'inscription/participation
- Événements obligatoires et optionnels
- Gestion des présences

### 👥 Gestion des Membres
- Authentification JWT
- Système de rôles et permissions
- Profils utilisateurs
- Système d'amis/connexions

### 🔐 Sécurité
- Authentification sécurisée
- Gestion fine des permissions
- Protection CSRF
- Rate limiting

## 🛠️ Stack Technique

### Backend
- **Framework** : NestJS (Node.js + TypeScript)
- **Base de données** : PostgreSQL 15
- **ORM** : Prisma
- **Cache** : Redis
- **Tests** : Jest

### Frontend
- **Framework** : Next.js 15 (React + TypeScript)
- **UI** : Tailwind CSS + shadcn/ui
- **État** : React Hooks
- **Tests** : Jest + React Testing Library

### Infrastructure
- **Containerisation** : Docker + Docker Compose
- **CI/CD** : GitHub Actions
- **Registry** : GitHub Container Registry (GHCR)
- **Reverse Proxy** : NGINX
- **SSL/TLS** : Let's Encrypt

## 🚀 Démarrage Rapide

### Prérequis

- Docker & Docker Compose
- Node.js 20+ (pour le développement local)
- Git

### Installation Locale

```bash
# 1. Cloner le repository
git clone git@github.com:raphgrt/25001-Un-Tissu-Pour-Demain.git
cd Site

# 2. Démarrer avec Docker Compose
docker-compose up -d

# 3. Initialiser la base de données (première fois uniquement)
docker-compose exec backend npx prisma migrate deploy
docker-compose exec backend npx prisma db seed

# 4. Accéder aux services
# Frontend: http://localhost:3000
# Backend: http://localhost:3001
# Adminer: http://localhost:8081

# 5. Arrêter les services
docker-compose down

# 6. Supprimer complètement (y compris les données)
docker-compose down -v
```

## 💻  Développement

### Structure du Projet

```
.
├── backend/                # API NestJS
│   ├── src/
│   │   ├── auth/          # Authentification
│   │   ├── users/         # Gestion utilisateurs
│   │   ├── products/      # Boutique
│   │   ├── orders/        # Commandes
│   │   ├── events/        # Événements
│   │   └── ...
│   └── prisma/            # Schéma base de données
│
├── frontend/              # Application Next.js
│   └── src/
│       ├── app/           # Pages et layouts
│       ├── components/    # Composants React
│       ├── lib/           # Utilitaires
│       └── types/         # Types TypeScript
│
├── scripts/               # Scripts de déploiement
├── nginx/                 # Configuration NGINX
└── .github/workflows/     # GitHub Actions
```

### Commandes de Développement

```bash
# Démarrer tous les services en développement
docker-compose up -d

# Voir les logs de tous les services
docker-compose logs -f

# Voir les logs d'un service spécifique
docker-compose logs -f backend
docker-compose logs -f frontend

# Rebuild un service après modification du Dockerfile
docker-compose build backend
docker-compose up -d backend

# Arrêter les services
docker-compose down

# Nettoyer complètement (images, volumes, etc.)
docker-compose down -v --rmi all
```

### Tests

```bash
# Tests backend (unitaires)
docker-compose exec backend npm test

# Tests backend (E2E)
docker-compose exec backend npm run test:e2e

# Tests frontend
docker-compose exec frontend npm test

# Coverage
docker-compose exec backend npm run test:cov
```

## 🚀 Déploiement

### Workflow de Déploiement

Le projet utilise Docker Compose pour orchestrer les services. Voir [Docs/DEPLOYMENT.md](Docs/DEPLOYMENT.md) pour plus de détails.

#### Développement Local

```bash
# Démarrer l'environnement de développement
docker-compose up -d

# Les volumes montent le code source pour le hot-reload
# Backend: http://localhost:3001
# Frontend: http://localhost:3000
```

#### Production

```bash
# 1. Créer un fichier .env.prod avec vos variables
cp .env.example .env.prod

# 2. Déployer avec le script
./scripts/deploy.sh v1.0.0

# Ou utiliser docker-compose.deploy.yml directement
docker-compose -f docker-compose.deploy.yml up -d
```

### Workflows GitHub Actions

Le projet utilise GitHub Actions pour l'intégration continue :

1. **Tests CI** : Exécutés automatiquement sur chaque push
2. **Build Docker** : Construction des images pour les releases
3. **Déploiement** : Déploiement automatique via script

Voir [Docs/WORKFLOW.md](Docs/WORKFLOW.md) pour la documentation complète du workflow CI/CD.

## 📚 Documentation

| Document | Description |
|----------|-------------|
| [Docs/ARCHITECTURE.md](Docs/ARCHITECTURE.md) | Architecture technique complète |
| [Docs/WORKFLOW.md](Docs/WORKFLOW.md) | Workflow de développement et CI/CD |
| [Docs/DEPLOYMENT.md](Docs/DEPLOYMENT.md) | Guide de déploiement |
| [BACKEND_API_SHOP.md](BACKEND_API_SHOP.md) | API de la boutique |
| [FRONTEND_API_INTEGRATION.md](FRONTEND_API_INTEGRATION.md) | Intégration API frontend |
| [FRONTEND_PERMISSIONS.md](FRONTEND_PERMISSIONS.md) | Système de permissions |

## 🔧 Commandes Docker Compose Utiles

### Gestion des Services

```bash
# Démarrer tous les services
docker-compose up -d

# Démarrer un service spécifique
docker-compose up -d backend

# Arrêter tous les services
docker-compose down

# Redémarrer un service
docker-compose restart backend

# Voir le statut des services
docker-compose ps
```

### Logs et Debugging

```bash
# Logs de tous les services
docker-compose logs -f

# Logs d'un service spécifique
docker-compose logs -f backend

# Dernières 100 lignes
docker-compose logs --tail=100 backend

# Entrer dans un conteneur
docker-compose exec backend sh
docker-compose exec frontend sh
```

### Base de Données

```bash
# Accéder à PostgreSQL
docker-compose exec postgres psql -U untissu_user -d untissu_db

# Exécuter les migrations
docker-compose exec backend npx prisma migrate deploy

# Générer le client Prisma
docker-compose exec backend npx prisma generate

# Seed de la base de données
docker-compose exec backend npx prisma db seed

# Backup de la base
docker-compose exec postgres pg_dump -U untissu_user untissu_db > backup.sql

# Restaurer un backup
docker-compose exec -T postgres psql -U untissu_user untissu_db < backup.sql
```

### Maintenance

```bash
# Rebuild après modification du code source
docker-compose build backend
docker-compose up -d backend

# Nettoyer les images inutilisées
docker system prune -a

# Supprimer tous les volumes (⚠️ perte de données)
docker-compose down -v

# Voir l'utilisation des ressources
docker stats
```

## 🏗️ Architecture

### Architecture Générale

```
┌─────────────────────────────────────────────────────────┐
│                    Client (Navigateur)                   │
└────────────────────────┬────────────────────────────────┘
                         │ HTTPS
                         ↓
┌─────────────────────────────────────────────────────────┐
│                    NGINX (Reverse Proxy)                 │
│  • SSL/TLS Termination                                   │
│  • Rate Limiting                                         │
│  • Static Files Caching                                  │
└──────────────┬──────────────────────────┬────────────────┘
               │                          │
               ↓                          ↓
┌──────────────────────┐      ┌──────────────────────┐
│   Frontend (Next.js)  │      │   Backend (NestJS)   │
│   • SSR/SSG          │      │   • REST API         │
│   • React Components │      │   • Authentication   │
│   • Tailwind CSS     │      │   • Business Logic   │
└──────────────────────┘      └──────┬───────────────┘
                                     │
                      ┌──────────────┼──────────────┐
                      ↓              ↓              ↓
              ┌───────────┐  ┌───────────┐  ┌───────────┐
              │PostgreSQL │  │   Redis   │  │  Uploads  │
              │    DB     │  │   Cache   │  │  Volume   │
              └───────────┘  └───────────┘  └───────────┘
```

### Workflow CI/CD

```
Developer → Git Push → GitHub
                         │
                         ↓
                    [CI Tests]
                         │
                         ↓
                  Tests Pass? ──No──> ❌ Stop
                         │
                        Yes
                         ↓
                 [Build Docker Images]
                         │
                         ↓
                [Push to GHCR]
                         │
                         ↓
                 [Create Release]
                         │
                         ↓
              [Deploy to VPS via SSH]
                         │
                         ↓
                  Health Checks
                         │
             ┌───────────┴───────────┐
             ↓                       ↓
          Success              Failure
             │                       │
             ↓                       ↓
        ✅ Done              🔄 Rollback
```

## 🤝 Contribution

### Workflow Git

```bash
# 1. Créer une branche
git checkout -b feature/ma-feature

# 2. Faire vos modifications
git add .
git commit -m "feat: description de la feature"

# 3. Pousser et créer une PR
git push origin feature/ma-feature
```

### Convention de Commits

Nous suivons [Conventional Commits](https://www.conventionalcommits.org/) :

- `feat:` Nouvelle fonctionnalité
- `fix:` Correction de bug
- `docs:` Documentation
- `style:` Formatage
- `refactor:` Refactoring
- `test:` Tests
- `chore:` Maintenance

### Code Review

Toutes les PR doivent :
- ✅ Passer les tests CI
- ✅ Être reviewées par au moins 1 personne
- ✅ Suivre les conventions de code
- ✅ Inclure des tests si nécessaire

## 📊 Monitoring & Logs

### Logs en Production

```bash
# Tous les services
make logs

# Service spécifique
ssh user@vps
cd /opt/maeva-platform
docker-compose -f docker-compose.deploy.yml logs backend
```

### Métriques

```bash
# Utilisation des ressources
docker stats

# Espace disque
docker system df
```

### Health Checks

```bash
# Backend
curl http://votre-vps:3001/health

# Frontend
curl http://votre-vps:3000

# Via NGINX
curl https://votredomaine.com/health
```

## 🔒 Sécurité

### Rapporter une Vulnérabilité

Envoyez un email à : security@maeva-platform.com

### Bonnes Pratiques

- ✅ Secrets stockés dans GitHub Secrets
- ✅ Conteneurs non-root
- ✅ SSL/TLS activé
- ✅ Rate limiting configuré
- ✅ Backups automatiques
- ✅ CORS configuré
- ✅ Headers de sécurité HTTP

## 📈 Roadmap

- [ ] Système de notifications
- [ ] Application mobile (React Native)
- [ ] Dashboard analytics
- [ ] Export de données
- [ ] API publique
- [ ] Webhooks
- [ ] Multi-tenancy

## 📞 Support

- **Documentation** : Voir les fichiers `.md`
- **Issues** : [GitHub Issues](https://github.com/raphgrt/25001-Un-Tissu-Pour-Demain/issues)
- **Discussions** : [GitHub Discussions](https://github.com/raphgrt/25001-Un-Tissu-Pour-Demain/discussions)

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier [LICENSE](LICENSE) pour plus de détails.

---

**Développé avec ❤️ pour l'association Un Tissu Pour Demain**

[![Made with NestJS](https://img.shields.io/badge/Made%20with-NestJS-E0234E?logo=nestjs)](https://nestjs.com/)
[![Made with Next.js](https://img.shields.io/badge/Made%20with-Next.js-000000?logo=next.js)](https://nextjs.org/)
[![Made with Docker](https://img.shields.io/badge/Made%20with-Docker-2496ED?logo=docker)](https://www.docker.com/)
