# 🔄 Workflow de Développement et CI/CD

## Table des Matières

- [Vue d'ensemble](#vue-densemble)
- [Workflow de Développement Local](#workflow-de-développement-local)
- [Gestion des Branches](#gestion-des-branches)
- [Conventions de Code](#conventions-de-code)
- [Tests](#tests)
- [CI/CD avec GitHub Actions](#cicd-avec-github-actions)
- [Processus de Release](#processus-de-release)
- [Déploiement](#déploiement)

## Vue d'ensemble

Le projet suit un workflow Git Flow simplifié avec intégration continue et déploiement automatisé via Docker Compose.

```mermaid
graph LR
    A[Développeur] --> B[Git Push]
    B --> C[GitHub]
    C --> D[GitHub Actions CI]
    D --> E{Tests Pass?}
    E -->|Oui| F[Build Docker Images]
    E -->|Non| G[Échec]
    F --> H[Push to GHCR]
    H --> I[Déploiement]
    I --> J[Production]
```

## Workflow de Développement Local

### 1. Configuration Initiale

```bash
# Cloner le projet
git clone git@github.com:raphgrt/25001-Un-Tissu-Pour-Demain.git
cd Site

# Démarrer l'environnement Docker
docker-compose up -d

# Initialiser la base de données
docker-compose exec backend npx prisma migrate deploy
docker-compose exec backend npx prisma db seed
```

### 2. Cycle de Développement

```bash
# 1. Créer une nouvelle branche
git checkout -b feature/ma-nouvelle-feature

# 2. Développer avec hot-reload
# Le code est monté via volumes Docker
# Les changements sont automatiquement détectés

# 3. Tester localement
docker-compose exec backend npm test
docker-compose exec frontend npm test

# 4. Commit et push
git add .
git commit -m "feat: ajout de ma nouvelle feature"
git push origin feature/ma-nouvelle-feature

# 5. Créer une Pull Request sur GitHub
```

### 3. Hot-Reload et Développement

Le fichier `docker-compose.yml` configure le hot-reload pour un développement fluide :

**Backend (NestJS)** :
```yaml
volumes:
  - ./backend:/app
  - /app/node_modules
command: npm run start:dev  # Watch mode activé
```

**Frontend (Next.js)** :
```yaml
volumes:
  - ./frontend:/app
  - /app/node_modules
command: npm run dev  # Fast Refresh activé
```

### 4. Commandes Utiles

```bash
# Voir les logs en temps réel
docker-compose logs -f backend
docker-compose logs -f frontend

# Redémarrer un service
docker-compose restart backend

# Rebuild après modification du Dockerfile
docker-compose build backend
docker-compose up -d backend

# Accéder au shell d'un conteneur
docker-compose exec backend sh
```

## Gestion des Branches

### Structure des Branches

```
main
 ├── develop
 │   ├── feature/user-profile
 │   ├── feature/event-system
 │   └── bugfix/auth-issue
 └── hotfix/critical-security-fix
```

### Types de Branches

- **`main`** : Production, toujours stable
- **`develop`** : Développement principal
- **`feature/*`** : Nouvelles fonctionnalités
- **`bugfix/*`** : Corrections de bugs
- **`hotfix/*`** : Corrections urgentes pour la production

### Workflow des Branches

```bash
# Feature
git checkout develop
git checkout -b feature/nouvelle-feature
# ... développement ...
git push origin feature/nouvelle-feature
# → Pull Request vers develop

# Bugfix
git checkout develop
git checkout -b bugfix/correction-bug
# ... correction ...
git push origin bugfix/correction-bug
# → Pull Request vers develop

# Hotfix
git checkout main
git checkout -b hotfix/securite-critique
# ... correction ...
git push origin hotfix/securite-critique
# → Pull Request vers main ET develop
```

## Conventions de Code

### Commits Conventionnels

Nous utilisons [Conventional Commits](https://www.conventionalcommits.org/) :

```bash
# Format
<type>(<scope>): <description>

# Types
feat:     # Nouvelle fonctionnalité
fix:      # Correction de bug
docs:     # Documentation
style:    # Formatage (pas de changement de code)
refactor: # Refactoring
test:     # Ajout/modification de tests
chore:    # Maintenance, dépendances

# Exemples
feat(auth): ajout du login avec JWT
fix(events): correction du bug de date
docs(readme): mise à jour des instructions
refactor(users): simplification du service
test(products): ajout des tests E2E
```

### Style de Code

**Backend (TypeScript/NestJS)** :
```bash
# Linter
docker-compose exec backend npm run lint

# Formatter
docker-compose exec backend npm run format

# Configuration: backend/eslint.config.mjs
```

**Frontend (TypeScript/Next.js)** :
```bash
# Linter
docker-compose exec frontend npm run lint

# Configuration: frontend/eslint.config.mjs
```

### Standards de Code

- **Variables** : camelCase
- **Classes** : PascalCase
- **Constantes** : UPPER_SNAKE_CASE
- **Fichiers** : kebab-case
- **Indentation** : 2 espaces
- **Quotes** : Single quotes pour TypeScript

## Tests

### Structure des Tests

```
backend/
├── src/
│   └── users/
│       ├── users.service.ts
│       ├── users.service.spec.ts      # Tests unitaires
│       ├── users.controller.ts
│       └── users.controller.spec.ts
└── test/
    └── users.e2e-spec.ts               # Tests E2E

frontend/
├── src/
│   └── components/
│       ├── Button.tsx
│       └── Button.test.tsx             # Tests composants
└── jest.config.js
```

### Exécution des Tests

```bash
# Backend - Tests Unitaires
docker-compose exec backend npm test

# Backend - Tests E2E
docker-compose exec backend npm run test:e2e

# Backend - Coverage
docker-compose exec backend npm run test:cov

# Frontend - Tests
docker-compose exec frontend npm test

# Tous les tests
docker-compose exec backend npm test && \
docker-compose exec backend npm run test:e2e && \
docker-compose exec frontend npm test
```

### Coverage

Les rapports de coverage sont générés dans :
- Backend : `backend/coverage/`
- Frontend : `frontend/coverage/`

```bash
# Voir le rapport de coverage
docker-compose exec backend npm run test:cov
open backend/coverage/lcov-report/index.html
```

### Bonnes Pratiques

- ✅ Tester chaque nouvelle fonctionnalité
- ✅ Maintenir > 80% de coverage
- ✅ Tests E2E pour les flows critiques
- ✅ Nommer les tests clairement : `should return user when valid ID`
- ✅ Isoler les tests (pas de dépendances entre tests)

## CI/CD avec GitHub Actions

### Workflows Disponibles

Le projet utilise GitHub Actions pour l'automatisation. Les workflows sont dans `.github/workflows/`.

#### 1. Tests CI

Déclenché sur : Push et Pull Requests

```yaml
# .github/workflows/ci.yml
- Checkout du code
- Setup Node.js
- Installation des dépendances
- Linting
- Tests unitaires
- Tests E2E
- Rapport de coverage
```

#### 2. Build Docker

Déclenché sur : Tags (releases)

```yaml
# .github/workflows/docker-build.yml
- Build des images Docker
- Tag des images
- Push vers GitHub Container Registry (GHCR)
```

#### 3. Déploiement

Déclenché sur : Tags (releases)

```yaml
# .github/workflows/deploy.yml
- Pull des nouvelles images
- Déploiement via script
- Health checks
- Rollback en cas d'échec
```

### Configuration des Secrets

Secrets GitHub requis :

```bash
# GitHub Settings → Secrets and variables → Actions

DATABASE_URL              # URL PostgreSQL
JWT_SECRET               # Secret JWT
GITHUB_TOKEN             # Token pour GHCR (auto-généré)
VPS_HOST                 # IP du serveur (optionnel)
VPS_USER                 # User SSH (optionnel)
VPS_SSH_KEY              # Clé SSH privée (optionnel)
```

### Visualisation du Workflow

```bash
# Voir les workflows
https://github.com/raphgrt/25001-Un-Tissu-Pour-Demain/actions

# Status badges dans README.md
![CI Tests](https://github.com/.../actions/workflows/ci.yml/badge.svg)
```

## Processus de Release

### Versioning Sémantique

Nous suivons [SemVer](https://semver.org/) : `MAJOR.MINOR.PATCH`

- **MAJOR** : Changements incompatibles de l'API
- **MINOR** : Nouvelles fonctionnalités rétrocompatibles
- **PATCH** : Corrections de bugs

### Créer une Release

```bash
# 1. Mettre à jour develop
git checkout develop
git pull origin develop

# 2. Merger dans main
git checkout main
git merge develop

# 3. Créer un tag
git tag -a v1.2.0 -m "Release v1.2.0: Description des changements"

# 4. Pousser le tag
git push origin v1.2.0

# 5. GitHub Actions s'occupe du reste !
```

### Contenu d'une Release

Une release inclut :
- 📝 **Notes de release** : CHANGELOG.md
- 🐳 **Images Docker** : Taguées et publiées sur GHCR
- 📦 **Assets** : Code source en ZIP/TAR
- 🔖 **Tag Git** : Version sémantique

### Automatisation

```yaml
# Après le push du tag, GitHub Actions :
1. Lance les tests
2. Build les images Docker :
   - ghcr.io/raphgrt/25001-un-tissu-pour-demain/backend:1.2.0
   - ghcr.io/raphgrt/25001-un-tissu-pour-demain/frontend:1.2.0
3. Publie sur GHCR
4. Crée la release GitHub
5. (Optionnel) Déploie automatiquement
```

## Déploiement

### Architecture de Déploiement

```
┌─────────────────────────────────────────┐
│           GitHub Container Registry      │
│  - backend:v1.2.0                       │
│  - frontend:v1.2.0                      │
└──────────────┬──────────────────────────┘
               │ docker pull
               ↓
┌─────────────────────────────────────────┐
│              Serveur Production          │
│  ┌─────────────────────────────────┐   │
│  │    docker-compose.deploy.yml    │   │
│  ├─────────────────────────────────┤   │
│  │  • NGINX (reverse proxy)        │   │
│  │  • Backend (NestJS)             │   │
│  │  • Frontend (Next.js)           │   │
│  │  • PostgreSQL                   │   │
│  │  • Redis                        │   │
│  └─────────────────────────────────┘   │
└─────────────────────────────────────────┘
```

### Déploiement Manuel

```bash
# 1. Sur le serveur, créer .env.prod
cat > .env.prod << EOF
GITHUB_REPOSITORY=raphgrt/25001-un-tissu-pour-demain
IMAGE_TAG=1.2.0
DATABASE_URL=postgresql://user:pass@postgres:5432/db
JWT_SECRET=your-secret
NODE_ENV=production
EOF

# 2. Exécuter le script de déploiement
./scripts/deploy.sh v1.2.0

# 3. Vérifier le déploiement
docker-compose -f docker-compose.deploy.yml ps
docker-compose -f docker-compose.deploy.yml logs -f
```

### Déploiement Automatique

```bash
# Le workflow GitHub Actions peut déployer automatiquement :

1. Déclenché par un tag
2. Build et push des images
3. SSH vers le serveur
4. Exécute deploy.sh
5. Health checks
6. Notifications (optionnel)
```

### Health Checks

```bash
# Backend
curl http://localhost:3001/health

# Frontend
curl http://localhost:3000

# Database
docker-compose exec postgres pg_isready

# Tous les services
docker-compose -f docker-compose.deploy.yml ps
```

### Rollback

```bash
# En cas de problème, rollback vers la version précédente :

# 1. Arrêter les services
docker-compose -f docker-compose.deploy.yml down

# 2. Changer le tag dans .env.prod
sed -i 's/IMAGE_TAG=1.2.0/IMAGE_TAG=1.1.0/' .env.prod

# 3. Redéployer
./scripts/deploy.sh v1.1.0
```

### Monitoring Post-Déploiement

```bash
# Logs
docker-compose -f docker-compose.deploy.yml logs -f

# Ressources
docker stats

# Santé des conteneurs
docker-compose -f docker-compose.deploy.yml ps

# Base de données
docker-compose exec postgres psql -U untissu_user -d untissu_db -c "SELECT version();"
```

## Bonnes Pratiques

### Développement

- ✅ Toujours travailler sur une branche feature/bugfix
- ✅ Commit fréquemment avec des messages clairs
- ✅ Tester localement avant de push
- ✅ Garder les PR petites et focalisées
- ✅ Demander une code review

### Tests

- ✅ Écrire des tests pour chaque feature
- ✅ Ne pas commit de code qui casse les tests
- ✅ Viser un coverage > 80%
- ✅ Tests E2E pour les flows critiques

### Docker

- ✅ Ne pas commit de fichiers sensibles (.env)
- ✅ Utiliser .dockerignore
- ✅ Builder localement avant de push
- ✅ Nettoyer régulièrement (`docker system prune`)

### Déploiement

- ✅ Toujours tester en staging avant production
- ✅ Faire des backups avant déploiement
- ✅ Monitorer les logs après déploiement
- ✅ Documenter les changements dans CHANGELOG.md
- ✅ Avoir un plan de rollback

## Troubleshooting

### Problèmes Fréquents

**Tests qui échouent localement** :
```bash
# Nettoyer et rebuilder
docker-compose down -v
docker-compose build --no-cache
docker-compose up -d
docker-compose exec backend npx prisma migrate deploy
```

**Hot-reload ne fonctionne pas** :
```bash
# Vérifier les volumes
docker-compose config
docker-compose restart backend
```

**Images Docker non trouvées** :
```bash
# Vérifier l'authentification GHCR
echo $GITHUB_TOKEN | docker login ghcr.io -u USERNAME --password-stdin

# Vérifier que les images existent
docker manifest inspect ghcr.io/raphgrt/25001-un-tissu-pour-demain/backend:1.2.0
```

**Déploiement échoue** :
```bash
# Vérifier les logs
docker-compose -f docker-compose.deploy.yml logs backend

# Vérifier la base de données
docker-compose exec postgres pg_isready

# Rollback
./scripts/deploy.sh v1.1.0
```

## Ressources

- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [NestJS Documentation](https://docs.nestjs.com/)
- [Next.js Documentation](https://nextjs.org/docs)
- [Conventional Commits](https://www.conventionalcommits.org/)
- [Semantic Versioning](https://semver.org/)

---

**Dernière mise à jour** : 24 novembre 2025
