#!/bin/bash

# Script de démarrage du projet SIG - EIT3

# Couleurs pour le terminal
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}🚀 Démarrage du Système de Suivi de Flotte EIT3${NC}\n"

# Vérifier que PostgreSQL est en cours d'exécution
echo -e "${YELLOW}✓ Vérification de PostgreSQL...${NC}"
psql -U postgres -c "SELECT 1" > /dev/null 2>&1
if [ $? -ne 0 ]; then
    echo -e "${RED}✗ PostgreSQL n'est pas accessible${NC}"
    echo "Assurez-vous que PostgreSQL est démarré"
    exit 1
fi
echo -e "${GREEN}✓ PostgreSQL est accessible${NC}\n"

# Démarrer le serveur backend
echo -e "${YELLOW}🔧 Démarrage du serveur backend...${NC}"
cd server
npm install > /dev/null 2>&1
npm start &
BACKEND_PID=$!
echo -e "${GREEN}✓ Backend démarré (PID: $BACKEND_PID)${NC}"
echo "  - Port : 5000"
echo "  - URL : http://localhost:5000\n"

# Attendre que le serveur démarre
sleep 3

# Démarrer le client frontend
echo -e "${YELLOW}🎨 Démarrage du client frontend...${NC}"
cd ../client
npm install > /dev/null 2>&1
npm start &
FRONTEND_PID=$!
echo -e "${GREEN}✓ Frontend démarré (PID: $FRONTEND_PID)${NC}"
echo "  - Port : 3000"
echo "  - URL : http://localhost:3000\n"

echo -e "${GREEN}✓ Application démarrée avec succès !${NC}"
echo -e "${GREEN}✓ Ouvrez http://localhost:3000 dans votre navigateur${NC}\n"

# Garder le script actif
wait
