#!/bin/bash

set -e

# Couleurs pour les logs
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}🚀 Démarrage du site en production...${NC}"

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
    echo -e "${YELLOW}💡 Créez le fichier .env.prod avec toutes les variables nécessaires${NC}"
    exit 1
fi

# Vérifier les variables critiques
MISSING_VARS=()
[ -z "$POSTGRES_PASSWORD" ] && MISSING_VARS+=("POSTGRES_PASSWORD")
[ -z "$JWT_SECRET" ] && MISSING_VARS+=("JWT_SECRET")
[ -z "$REDIS_PASSWORD" ] && MISSING_VARS+=("REDIS_PASSWORD")

if [ ${#MISSING_VARS[@]} -ne 0 ]; then
    echo -e "${RED}❌ Variables manquantes dans .env.prod:${NC}"
    printf '%s\n' "${MISSING_VARS[@]}"
    exit 1
fi

echo -e "${GREEN}✅ Toutes les variables requises sont présentes${NC}"

# Sauvegarder l'ancienne configuration pour rollback
if [ -f .env.prod ]; then
    cp .env.prod .env.prod.backup
    echo -e "${GREEN}💾 Backup de la configuration créé${NC}"
fi

# Arrêter les anciens conteneurs si ils existent
if docker compose -f docker-compose.prod.yml ps -q 2>/dev/null | grep -q .; then
    echo -e "${YELLOW}🛑 Arrêt des conteneurs existants...${NC}"
    docker compose -f docker-compose.prod.yml down
fi

# Build les images Docker
echo -e "${YELLOW}🔨 Construction des images Docker...${NC}"
echo -e "${YELLOW}   Cela peut prendre plusieurs minutes...${NC}"

if ! docker compose -f docker-compose.prod.yml build; then
    echo -e "${RED}❌ Échec de la construction des images!${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Images construites avec succès${NC}"

# Démarrer les conteneurs
echo -e "${YELLOW}🚀 Démarrage des conteneurs...${NC}"
docker compose -f docker-compose.prod.yml up -d

# Attendre que les services soient prêts
echo -e "${YELLOW}⏳ Attente du démarrage des services...${NC}"
sleep 20

# Vérifier l'état des conteneurs
echo -e "${GREEN}📊 État des conteneurs:${NC}"
docker compose -f docker-compose.prod.yml ps

# Attendre que le backend soit healthy
echo -e "${YELLOW}⏳ Attente que le backend soit prêt...${NC}"
for i in {1..30}; do
    if docker compose -f docker-compose.prod.yml ps | grep backend | grep -q "healthy"; then
        echo -e "${GREEN}✅ Backend est prêt!${NC}"
        break
    fi
    if [ $i -eq 30 ]; then
        echo -e "${RED}❌ Le backend n'est pas devenu healthy après 60 secondes${NC}"
        echo -e "${YELLOW}📝 Logs du backend:${NC}"
        docker compose -f docker-compose.prod.yml logs backend
        exit 1
    fi
    sleep 2
done

# Exécuter les migrations de base de données
echo -e "${YELLOW}🔄 Exécution des migrations de base de données...${NC}"
docker compose -f docker-compose.prod.yml exec -T backend npx prisma migrate deploy || {
    echo -e "${RED}❌ Les migrations ont échoué!${NC}"
    echo -e "${YELLOW}📝 Logs du backend:${NC}"
    docker compose -f docker-compose.prod.yml logs backend
    exit 1
}

# Optionnel: Seed la base de données (décommenter si nécessaire)
# echo -e "${YELLOW}🌱 Initialisation des données...${NC}"
# docker compose -f docker-compose.prod.yml exec -T backend npm run seed

# Afficher les logs récents
echo -e "${GREEN}📝 Logs récents:${NC}"
docker compose -f docker-compose.prod.yml logs --tail=50

echo -e "${GREEN}✅ Site démarré avec succès!${NC}"
echo -e "${GREEN}🌐 Backend disponible sur le port: 3001${NC}"
echo -e "${GREEN}🌐 Frontend disponible sur le port: 3000${NC}"
echo -e ""
echo -e "${YELLOW}📌 Commandes utiles:${NC}"
echo -e "${YELLOW}   Voir les logs:        docker compose -f docker-compose.prod.yml logs -f${NC}"
echo -e "${YELLOW}   Arrêter le site:      docker compose -f docker-compose.prod.yml down${NC}"
echo -e "${YELLOW}   Redémarrer le site:   docker compose -f docker-compose.prod.yml restart${NC}"
echo -e "${YELLOW}   Voir l'état:          docker compose -f docker-compose.prod.yml ps${NC}"
