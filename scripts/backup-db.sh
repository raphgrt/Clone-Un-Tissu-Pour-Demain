#!/bin/bash

# Script de backup de la base de données PostgreSQL
# Usage: ./backup-db.sh [destination_folder]

set -e

# Couleurs
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# Configuration
BACKUP_DIR=${1:-"$HOME/untissu/backups"}
TIMESTAMP=$(date +%Y%m%d-%H%M%S)
BACKUP_FILE="untissu-db-backup-${TIMESTAMP}.sql"
BACKUP_COMPRESSED="untissu-db-backup-${TIMESTAMP}.sql.gz"

echo -e "${GREEN}📦 Backup de la base de données${NC}"
echo -e "${YELLOW}Dossier: ${BACKUP_DIR}${NC}"

# Créer le dossier de backup s'il n'existe pas
mkdir -p "${BACKUP_DIR}"

# Charger les variables d'environnement
if [ -f .env.prod ]; then
    source .env.prod
else
    echo -e "${RED}❌ Fichier .env.prod introuvable!${NC}"
    exit 1
fi

# Vérifier que Docker Compose est en cours d'exécution
if ! docker compose -f docker-compose.deploy.yml ps | grep -q "postgres"; then
    echo -e "${RED}❌ Le conteneur PostgreSQL n'est pas en cours d'exécution!${NC}"
    exit 1
fi

echo -e "${YELLOW}🔄 Création du backup...${NC}"

# Créer le backup
docker compose -f docker-compose.deploy.yml exec -T postgres pg_dump \
    -U "${POSTGRES_USER}" \
    -d "${POSTGRES_DB}" \
    --clean \
    --if-exists \
    --no-owner \
    --no-acl \
    > "${BACKUP_DIR}/${BACKUP_FILE}"

# Vérifier que le backup a réussi
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Backup SQL créé: ${BACKUP_FILE}${NC}"
    
    # Compresser le backup
    echo -e "${YELLOW}🗜️  Compression du backup...${NC}"
    gzip "${BACKUP_DIR}/${BACKUP_FILE}"
    
    # Calculer la taille
    SIZE=$(du -h "${BACKUP_DIR}/${BACKUP_COMPRESSED}" | cut -f1)
    echo -e "${GREEN}✅ Backup compressé: ${BACKUP_COMPRESSED} (${SIZE})${NC}"
    
    # Afficher les statistiques
    echo ""
    echo -e "${GREEN}📊 Statistiques:${NC}"
    echo "   Fichier: ${BACKUP_DIR}/${BACKUP_COMPRESSED}"
    echo "   Taille: ${SIZE}"
    echo "   Date: $(date)"
    
    # Nettoyer les anciens backups (garder les 7 derniers jours)
    echo ""
    echo -e "${YELLOW}🧹 Nettoyage des anciens backups (> 7 jours)...${NC}"
    find "${BACKUP_DIR}" -name "untissu-db-backup-*.sql.gz" -mtime +7 -delete
    
    REMAINING=$(ls -1 "${BACKUP_DIR}"/untissu-db-backup-*.sql.gz 2>/dev/null | wc -l)
    echo -e "${GREEN}✅ ${REMAINING} backup(s) conservé(s)${NC}"
    
else
    echo -e "${RED}❌ Échec de la création du backup!${NC}"
    exit 1
fi

echo ""
echo -e "${GREEN}✅ Backup terminé avec succès!${NC}"
echo -e "${YELLOW}💡 Pour restaurer ce backup:${NC}"
echo "   gunzip -c ${BACKUP_DIR}/${BACKUP_COMPRESSED} | docker compose -f docker-compose.deploy.yml exec -T postgres psql -U ${POSTGRES_USER} -d ${POSTGRES_DB}"
