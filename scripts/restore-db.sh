#!/bin/bash

# Script de restauration de backup
# Usage: ./restore-db.sh <backup_file.sql.gz>

set -e

# Couleurs
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

if [ -z "$1" ]; then
    echo -e "${RED}❌ Usage: ./restore-db.sh <backup_file.sql.gz>${NC}"
    echo ""
    echo "Backups disponibles:"
    ls -lh ~/untissu/backups/*.sql.gz 2>/dev/null || echo "  Aucun backup trouvé"
    exit 1
fi

BACKUP_FILE=$1

if [ ! -f "$BACKUP_FILE" ]; then
    echo -e "${RED}❌ Fichier de backup introuvable: ${BACKUP_FILE}${NC}"
    exit 1
fi

echo -e "${YELLOW}⚠️  ATTENTION: Cette opération va:${NC}"
echo -e "${YELLOW}  - Supprimer toutes les données actuelles${NC}"
echo -e "${YELLOW}  - Restaurer le backup: $(basename ${BACKUP_FILE})${NC}"
echo ""

read -p "Êtes-vous sûr de vouloir continuer? (oui/non): " -r
if [[ ! $REPLY =~ ^[Oo][Uu][Ii]$ ]]; then
    echo -e "${RED}❌ Restauration annulée${NC}"
    exit 0
fi

# Charger les variables d'environnement
if [ -f .env.prod ]; then
    source .env.prod
else
    echo -e "${RED}❌ Fichier .env.prod introuvable!${NC}"
    exit 1
fi

echo ""
echo -e "${YELLOW}🔄 Restauration en cours...${NC}"

# Restaurer le backup
gunzip -c "$BACKUP_FILE" | docker compose -f docker-compose.deploy.yml exec -T postgres psql -U "${POSTGRES_USER}" -d "${POSTGRES_DB}"

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Base de données restaurée avec succès!${NC}"
    echo ""
    echo -e "${YELLOW}💡 Redémarrez les services:${NC}"
    echo "   docker compose -f docker-compose.deploy.yml restart backend"
else
    echo -e "${RED}❌ Échec de la restauration!${NC}"
    exit 1
fi
