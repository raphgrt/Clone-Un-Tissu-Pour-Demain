#!/bin/bash

set -e

# Couleurs pour les logs
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}🚀 Démarrage du déploiement...${NC}"

# Récupérer le tag depuis le paramètre ou utiliser 'latest'
IMAGE_TAG=${1:-latest}
echo -e "${YELLOW}📦 Tag de l'image: ${IMAGE_TAG}${NC}"

# Charger les variables d'environnement depuis .env.prod
if [ -f .env.prod ]; then
    echo -e "${GREEN}✅ Chargement des variables depuis .env.prod${NC}"
    # Charger les variables dans le shell
    set -a
    source .env.prod
    set +a
    # Créer un fichier .env pour Docker Compose
    cp .env.prod .env
    echo -e "${GREEN}📄 Fichier .env créé pour Docker Compose${NC}"
else
    echo -e "${RED}❌ Fichier .env.prod introuvable!${NC}"
    echo -e "${YELLOW}💡 Créez le fichier .env.prod à partir de .env.prod.example${NC}"
    exit 1
fi

# Vérifier que GITHUB_REPOSITORY est défini
if [ -z "$GITHUB_REPOSITORY" ]; then
    echo -e "${RED}❌ GITHUB_REPOSITORY n'est pas défini dans .env.prod!${NC}"
    echo -e "${YELLOW}💡 Ajoutez: GITHUB_REPOSITORY=raphgrt/25001-un-tissu-pour-demain${NC}"
    exit 1
fi

# Convertir le nom du repository en minuscules pour Docker
export GITHUB_REPOSITORY=$(echo "$GITHUB_REPOSITORY" | tr '[:upper:]' '[:lower:]')

# Si IMAGE_TAG n'est pas défini dans .env.prod, utiliser le paramètre
if [ -z "${IMAGE_TAG}" ]; then
    export IMAGE_TAG=${1:-latest}
fi

# Retirer le 'v' du début du tag si présent (v0.6.1 -> 0.6.1)
# Les images Docker sont taguées sans le 'v' par le workflow GitHub Actions
if [[ "$IMAGE_TAG" =~ ^v[0-9] ]]; then
    export IMAGE_TAG="${IMAGE_TAG#v}"
    echo -e "${YELLOW}ℹ️  Tag normalisé: v${IMAGE_TAG} -> ${IMAGE_TAG}${NC}"
fi

# Mettre à jour le fichier .env
sed -i "s|^GITHUB_REPOSITORY=.*|GITHUB_REPOSITORY=${GITHUB_REPOSITORY}|" .env
sed -i "s|^IMAGE_TAG=.*|IMAGE_TAG=${IMAGE_TAG}|" .env
# Si IMAGE_TAG n'existe pas dans .env, l'ajouter
grep -q "^IMAGE_TAG=" .env || echo "IMAGE_TAG=${IMAGE_TAG}" >> .env

echo -e "${GREEN}📦 Repository: ${GITHUB_REPOSITORY}${NC}"
echo -e "${GREEN}🏷️  Tag: ${IMAGE_TAG}${NC}"

# Vérifier que Docker est authentifié pour GHCR si nécessaire
echo -e "${YELLOW}🔐 Vérification de l'authentification Docker...${NC}"
if ! docker pull ghcr.io/${GITHUB_REPOSITORY}/backend:${IMAGE_TAG} 2>&1 | grep -q "Downloaded"; then
    if docker pull ghcr.io/${GITHUB_REPOSITORY}/backend:${IMAGE_TAG} 2>&1 | grep -q "denied\|unauthorized"; then
        echo -e "${RED}❌ Erreur d'authentification Docker!${NC}"
        echo -e "${YELLOW}💡 Authentifiez-vous avec: echo \$GITHUB_TOKEN | docker login ghcr.io -u USERNAME --password-stdin${NC}"
        echo -e "${YELLOW}💡 Ou vérifiez que les packages sont bien publics sur GitHub${NC}"
        exit 1
    fi
fi

# Sauvegarder l'ancienne configuration pour rollback
if [ -f .env.prod ]; then
    cp .env.prod .env.prod.backup
    echo -e "${GREEN}💾 Backup de la configuration créé${NC}"
fi

# Arrêter les anciens conteneurs
echo -e "${YELLOW}🛑 Arrêt des anciens conteneurs...${NC}"
docker compose -f docker-compose.deploy.yml down

# Nettoyer les anciens volumes orphelins (optionnel)
# docker volume prune -f

# Télécharger les nouvelles images
echo -e "${YELLOW}📥 Téléchargement des nouvelles images...${NC}"
echo -e "${YELLOW}   - ghcr.io/${GITHUB_REPOSITORY}/backend:${IMAGE_TAG}${NC}"
echo -e "${YELLOW}   - ghcr.io/${GITHUB_REPOSITORY}/frontend:${IMAGE_TAG}${NC}"

if ! docker compose -f docker-compose.deploy.yml pull; then
    echo -e "${RED}❌ Échec du téléchargement des images!${NC}"
    echo -e "${YELLOW}💡 Vérifiez que les images existent avec ces commandes:${NC}"
    echo -e "${YELLOW}   docker manifest inspect ghcr.io/${GITHUB_REPOSITORY}/backend:${IMAGE_TAG}${NC}"
    echo -e "${YELLOW}   docker manifest inspect ghcr.io/${GITHUB_REPOSITORY}/frontend:${IMAGE_TAG}${NC}"
    exit 1
fi

# Démarrer les nouveaux conteneurs
echo -e "${YELLOW}🚀 Démarrage des nouveaux conteneurs...${NC}"
docker compose -f docker-compose.deploy.yml up -d

# Attendre que les services soient prêts
echo -e "${YELLOW}⏳ Attente du démarrage des services...${NC}"
sleep 20

# Vérifier l'état des conteneurs
echo -e "${GREEN}📊 État des conteneurs:${NC}"
docker compose -f docker-compose.deploy.yml ps

# Attendre que le backend soit healthy
echo -e "${YELLOW}⏳ Attente que le backend soit prêt...${NC}"
for i in {1..30}; do
    if docker compose -f docker-compose.deploy.yml ps | grep backend | grep -q "healthy"; then
        echo -e "${GREEN}✅ Backend est prêt!${NC}"
        break
    fi
    if [ $i -eq 30 ]; then
        echo -e "${RED}❌ Le backend n'est pas devenu healthy après 60 secondes${NC}"
        docker compose -f docker-compose.deploy.yml logs backend
        exit 1
    fi
    sleep 2
done

# Exécuter les migrations de base de données
echo -e "${YELLOW}🔄 Exécution des migrations de base de données...${NC}"
docker compose -f docker-compose.deploy.yml exec -T backend npx prisma migrate deploy || {
    echo -e "${RED}❌ Les migrations ont échoué!${NC}"
    echo -e "${YELLOW}📝 Logs du backend:${NC}"
    docker compose -f docker-compose.deploy.yml logs backend
    exit 1
}

# Afficher les logs récents
echo -e "${GREEN}📝 Logs récents:${NC}"
docker compose -f docker-compose.deploy.yml logs --tail=50

echo -e "${GREEN}✅ Déploiement terminé avec succès!${NC}"
echo -e "${GREEN}🌐 Backend disponible sur le port: ${BACKEND_PORT:-3001}${NC}"
echo -e "${GREEN}🌐 Frontend disponible sur le port: ${FRONTEND_PORT:-3000}${NC}"
