#!/bin/bash

# Script pour arrêter l'application Docker
# Usage: 
#   ./stop.sh              # Arrêter les conteneurs
#   ./stop.sh --clean      # Arrêter et supprimer les conteneurs
#   ./stop.sh --purge      # Tout supprimer (conteneurs + volumes + images)

set -e

# Couleurs
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m'

MODE=${1:-"stop"}

echo -e "${BLUE}╔════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   🛑 Arrêt de l'application Untissu   ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════╝${NC}"
echo ""

case "$MODE" in
    "stop"|"")
        echo -e "${YELLOW}Mode: Arrêt simple${NC}"
        echo -e "${YELLOW}Les conteneurs seront arrêtés mais conservés${NC}"
        echo ""
        
        docker compose -f docker-compose.deploy.yml stop
        
        echo ""
        echo -e "${GREEN}✅ Conteneurs arrêtés${NC}"
        echo -e "${YELLOW}💡 Pour redémarrer: docker compose -f docker-compose.deploy.yml start${NC}"
        ;;
        
    "--clean"|"-c")
        echo -e "${YELLOW}Mode: Nettoyage complet${NC}"
        echo -e "${YELLOW}Les conteneurs seront arrêtés et supprimés${NC}"
        echo -e "${YELLOW}Les volumes (données) seront conservés${NC}"
        echo ""
        
        read -p "Êtes-vous sûr ? (oui/non): " -r
        if [[ ! $REPLY =~ ^[Oo][Uu][Ii]$ ]]; then
            echo -e "${RED}❌ Opération annulée${NC}"
            exit 0
        fi
        
        echo ""
        echo -e "${YELLOW}🛑 Arrêt et suppression des conteneurs...${NC}"
        docker compose -f docker-compose.deploy.yml down
        
        echo ""
        echo -e "${GREEN}✅ Conteneurs supprimés${NC}"
        echo -e "${YELLOW}💡 Les données PostgreSQL et uploads sont conservées${NC}"
        echo -e "${YELLOW}💡 Pour redémarrer: ./scripts/deploy.sh${NC}"
        ;;
        
    "--purge"|"-p")
        echo -e "${RED}╔════════════════════════════════════════╗${NC}"
        echo -e "${RED}║        ⚠️  MODE DESTRUCTIF  ⚠️         ║${NC}"
        echo -e "${RED}╚════════════════════════════════════════╝${NC}"
        echo ""
        echo -e "${RED}ATTENTION: Cette opération va supprimer:${NC}"
        echo -e "${RED}  - Tous les conteneurs${NC}"
        echo -e "${RED}  - Tous les volumes (BASE DE DONNÉES incluse)${NC}"
        echo -e "${RED}  - Toutes les images Docker locales${NC}"
        echo -e "${RED}  - Tous les réseaux${NC}"
        echo ""
        echo -e "${YELLOW}💾 Il est FORTEMENT recommandé de faire un backup avant!${NC}"
        echo -e "${YELLOW}   ./scripts/backup-db.sh${NC}"
        echo ""
        
        read -p "Tapez 'SUPPRIMER TOUT' pour confirmer: " -r
        if [[ ! $REPLY == "SUPPRIMER TOUT" ]]; then
            echo -e "${RED}❌ Opération annulée${NC}"
            exit 0
        fi
        
        echo ""
        echo -e "${RED}🗑️  Suppression de tout...${NC}"
        
        # Arrêter et supprimer les conteneurs
        echo -e "${YELLOW}🛑 Arrêt des conteneurs...${NC}"
        docker compose -f docker-compose.deploy.yml down -v --remove-orphans
        
        # Supprimer les images
        echo -e "${YELLOW}🗑️  Suppression des images...${NC}"
        docker images | grep "untissu\|25001-un-tissu-pour-demain" | awk '{print $3}' | xargs -r docker rmi -f
        
        # Nettoyer le système Docker
        echo -e "${YELLOW}🧹 Nettoyage du système Docker...${NC}"
        docker system prune -af --volumes
        
        echo ""
        echo -e "${GREEN}✅ Suppression complète terminée${NC}"
        echo -e "${RED}⚠️  Toutes les données ont été supprimées${NC}"
        echo -e "${YELLOW}💡 Pour réinstaller: ./scripts/deploy.sh${NC}"
        ;;
        
    "--help"|"-h")
        echo "Usage: ./stop.sh [OPTIONS]"
        echo ""
        echo "Options:"
        echo "  (aucune)       Arrêter les conteneurs (données conservées)"
        echo "  --clean, -c    Arrêter et supprimer les conteneurs (données conservées)"
        echo "  --purge, -p    Tout supprimer (conteneurs + volumes + images)"
        echo "  --help, -h     Afficher cette aide"
        echo ""
        echo "Exemples:"
        echo "  ./stop.sh              # Arrêt simple"
        echo "  ./stop.sh --clean      # Suppression des conteneurs"
        echo "  ./stop.sh --purge      # Suppression totale (ATTENTION!)"
        ;;
        
    *)
        echo -e "${RED}❌ Option inconnue: $MODE${NC}"
        echo "Utilisez --help pour voir les options disponibles"
        exit 1
        ;;
esac

echo ""
echo -e "${BLUE}═══════════════════════════════════════${NC}"
