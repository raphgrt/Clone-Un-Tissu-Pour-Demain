# Dockerfile pour le backend NestJS

# Stage 1: Development
FROM node:20-alpine AS development

WORKDIR /app

# Installer curl pour le healthcheck et le seed
RUN apk add --no-cache curl

# Copier les fichiers de dépendances
COPY package*.json ./

# Installer toutes les dépendances (dev + prod)
RUN npm ci

# Installer Prisma CLI et NestJS CLI globalement
RUN npm install -g prisma @nestjs/cli

# Copier les fichiers source
COPY . .

# Copier et rendre exécutable l'entrypoint
COPY docker-entrypoint.sh /usr/local/bin/
RUN chmod +x /usr/local/bin/docker-entrypoint.sh

# Générer le client Prisma
RUN npx prisma generate

EXPOSE 3000

ENTRYPOINT ["docker-entrypoint.sh"]

# Stage 2: Build
FROM node:20-alpine AS build

WORKDIR /app

# Copier les fichiers de dépendances
COPY package*.json ./

# Installer toutes les dépendances
RUN npm ci

# Copier les fichiers source
COPY . .

# Générer le client Prisma
RUN npx prisma generate

# Build de l'application
RUN npm run build

# Stage 3: Production
FROM node:20-alpine AS production

WORKDIR /app

# Copier les fichiers de dépendances
COPY package*.json ./

# Installer seulement les dépendances de production
RUN npm ci --only=production

# Installer Prisma CLI pour les migrations
RUN npm install -g prisma

# Copier le build depuis l'étape précédente
COPY --from=build /app/dist ./dist
COPY --from=build /app/prisma ./prisma
COPY --from=build /app/generated ./generated

# Créer un utilisateur non-root
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nestjs -u 1001

# Changer les permissions
RUN chown -R nestjs:nodejs /app

# Changer d'utilisateur
USER nestjs

EXPOSE 3000

# Healthcheck
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

CMD ["node", "dist/main"]
