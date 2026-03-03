# Système de Suivi de Flotte avec Géolocalisation - EIT3

Un système completo de gestion et visualisation en temps réel de la position des véhicules sur une carte avec historique des trajets et fonctionnalités de recherche géographique.

## Table des matières

- [Fonctionnalités](#fonctionnalités)
- [Stack Technique](#stack-technique)
- [Architecture](#architecture)
- [Installation](#installation)
- [Configuration](#configuration)
- [Utilisation](#utilisation)
- [Documentation API](#documentation-api)
- [Base de Données](#base-de-données)
- [Déploiement](#déploiement)

---

## ✨ Fonctionnalités

### Core Features
- ✅ **Authentification simple** : Login/Inscription avec JWT
- ✅ **CRUD Véhicules** : Création, modification, suppression, consultation
- ✅ **Enregistrement GPS** : Enregistrement des positions en temps réel
- ✅ **Affichage Carte** : Visualisation des véhicules sur cartographie interactive (Leaflet/OpenStreetMap)
- ✅ **Historique Trajets** : Affichage des polylines d'historique sur 24h
- ✅ **Recherche Géographique** : Recherche par rayon, plus proche véhicule
- ✅ **Indicateurs Statut** : En ligne/Hors ligne/Inactif
- ✅ **Statistiques** : Vitesse moyenne, max, nombre de positions

### Advanced Features
- 📊 Utilisation complète de **PostGIS** pour requêtes spatiales
- 🗂️ Indexation optimisée (spatial, temporelle, composite)
- 🔒 Contrôle d'accès basé sur les rôles (Admin/User)
- 🔄 Rafraîchissement automatique des données (30s)
- 📱 Interface responsive

---

## 🛠️ Stack Technique

### Backend
- **Runtime** : Node.js v18+
- **Framework** : Express.js 5.2
- **Base de Données** : PostgreSQL 13+ + PostGIS 3+
- **Authentification** : JWT + BCryptJS
- **ORM/Query** : pg (client natif PostgreSQL)

### Frontend
- **Framework** : React 19
- **Cartographie** : React Leaflet 5 + Leaflet 1.9
- **Client HTTP** : Axios
- **Styles** : CSS3 + CSS Grid/Flexbox

### Outils
- **Contrôle de versions** : Git/GitHub
- **Package managers** : npm

---

## 🏗️ Architecture

### Structure du Projet

```
projet-sig-eit3/
├── server/                          # Backend Node.js + Express
│   ├── config/
│   │   ├── db.js                   # Configuration PostgreSQL
│   │   └── schema.sql              # Schéma base de données
│   ├── controllers/
│   │   ├── controleurAuthentication.js
│   │   └── controleurVehicules.js
│   ├── services/
│   │   ├── serviceAuthentication.js
│   │   └── serviceVehicule.js
│   ├── routes/
│   │   ├── routesAuthentication.js
│   │   └── routesVehicules.js
│   ├── middlewares/
│   │   └── auth.js                 # JWT verification
│   ├── index.js                    # Entrée serveur
│   ├── package.json
│   └── .env                        # Variables d'environnement
│
├── client/                          # Frontend React
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Auth.js             # Login/Inscription
│   │   │   ├── Auth.css
│   │   │   ├── CarteSuivi.js       # Carte Leaflet
│   │   │   ├── CarteSuivi.css
│   │   │   ├── GestionVehicules.js # CRUD Véhicules
│   │   │   └── GestionVehicules.css
│   │   ├── services/
│   │   │   └── api.js              # Client API
│   │   ├── App.js                  # Composant principal
│   │   ├── App.css
│   │   └── index.js
│   └── package.json
│
└── README.md                        # Cette documentation
```

### Architecture en Couches (Backend)

```
Routes (Express) 
    ↓
Controllers (logique métier)
    ↓
Services (gestion données + PostGIS)
    ↓
Database (PostgreSQL + PostGIS)

Middlewares (Auth, CORS)
```

---

## 📦 Installation

### Prérequis

1. **PostgreSQL 13+** avec extension PostGIS
   ```bash
   # Windows : https://www.postgresql.org/download/windows/
   # macOS : brew install postgresql postgis
   # Linux : sudo apt-get install postgresql postgresql-contrib postgis
   ```

2. **Node.js 18+**
   ```bash
   # https://nodejs.org/
   ```

3. **Git**

### Étapes d'installation

#### 1. Cloner le repository

```bash
git clone https://github.com/yourusername/projet-sig-eit3.git
cd projet-sig-eit3
```

#### 2. Configuration PostgreSQL

```bash
# Créer la base de données
createdb sig_flotte_eit3

# Activer PostGIS
psql -d sig_flotte_eit3 -c "CREATE EXTENSION postgis;"

# Importer le schéma
psql -d sig_flotte_eit3 -f server/config/schema.sql
```

#### 3. Configuration Backend

```bash
cd server

# Installer les dépendances
npm install

# Créer le fichier .env (voir section Configuration)
cp .env.example .env

# Éditer .env avec vos paramètres
nano .env
```

#### 4. Configuration Frontend

```bash
cd ../client

# Installer les dépendances
npm install

# Créer .env pour l'URL de l'API (optionnel)
echo "REACT_APP_API_URL=http://localhost:5000/api" > .env
```

---

## ⚙️ Configuration

### Backend (.env)

```env
# Serveur
PORT=5000
NODE_ENV=development

# Base de données PostgreSQL
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=votre_mot_de_passe
DB_NAME=sig_flotte_eit3

# JWT
JWT_SECRET=votre_clé_secrète_à_changer

# CORS
CORS_ORIGIN=http://localhost:3000
```

### Frontend (.env optionnel)

```env
REACT_APP_API_URL=http://localhost:5000/api
```

---

## 🚀 Utilisation

### Démarrer l'application

#### Terminal 1 : Backend

```bash
cd server
npm start
# Le serveur démarre sur http://localhost:5000
```

#### Terminal 2 : Frontend

```bash
cd client
npm start
# L'app React démarre sur http://localhost:3000
```

### Accès à l'application

1. Ouvrir http://localhost:3000 dans le navigateur
2. **Créer un compte** ou utiliser les données de test :
   - Email : `user@fleet.local`
   - Mot de passe : (créer un nouveau compte)
3. Se connecter et utiliser l'application

### Workflows principaux

#### 1. Ajouter un véhicule
- Aller à l'onglet "Gestion des Véhicules"
- Cliquer "+ Ajouter un véhicule"
- Remplir les champs et enregistrer

#### 2. Visualiser sur la carte
- Aller à l'onglet "Carte de Suivi"
- Voir tous les véhicules sur la carte

#### 3. Voir l'historique d'un véhicule
- Cliquer sur un véhicule sur la carte
- Cliquer "Historique du véhicule"
- La polyline s'affiche

#### 4. Rechercher des véhicules proches
- Cliquer "Véhicules près de moi" (géolocalisation)
- Ou ajuster le rayon et cliquer

---

## 📡 Documentation API

URL de base : `http://localhost:5000/api`

### 🔐 Authentification

#### Inscription
```http
POST /auth/inscription
Content-Type: application/json

{
  "email": "utilisateur@example.com",
  "motDePasse": "password123",
  "nom": "Jean Dupont"
}

Response 201:
{
  "message": "Utilisateur créé avec succès",
  "utilisateur": {
    "id": 1,
    "email": "utilisateur@example.com",
    "nom": "Jean Dupont",
    "role": "user"
  }
}
```

#### Connexion
```http
POST /auth/connexion
Content-Type: application/json

{
  "email": "utilisateur@example.com",
  "motDePasse": "password123"
}

Response 200:
{
  "message": "Connexion réussie",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "utilisateur": {
    "id": 1,
    "email": "utilisateur@example.com",
    "nom": "Jean Dupont",
    "role": "user"
  }
}
```

#### Récupérer profil (authentifié)
```http
GET /auth/profil
Authorization: Bearer [TOKEN]

Response 200:
{
  "id": 1,
  "email": "utilisateur@example.com",
  "nom": "Jean Dupont",
  "role": "user",
  "actif": true
}
```

---

### Véhicules

#### Lister tous les véhicules
```http
GET /vehicules/liste

Response 200:
[
  {
    "id": 1,
    "nom": "Renault Express 1",
    "immatriculation": "AM-123-EI",
    "type": "Utilitaire Léger",
    "marque": "Renault",
    "modele": "Express",
    "statut": "actif",
    "latitude": 48.8566,
    "longitude": 2.3522,
    "vitesse": 45.5,
    "direction": "N",
    "date_gps": "2026-03-03T10:30:00Z",
    "statut_connexion": "en_ligne"
  }
]
```

#### Récupérer un véhicule
```http
GET /vehicules/:id

Response 200:
{
  "id": 1,
  "nom": "Renault Express 1",
  "immatriculation": "AM-123-EI",
  ...
}
```

#### Créer un véhicule (authentifié)
```http
POST /vehicules
Authorization: Bearer [TOKEN]
Content-Type: application/json

{
  "nom": "Peugeot Boxer",
  "immatriculation": "CD-999-EI",
  "type": "Utilitaire Léger",
  "marque": "Peugeot",
  "modele": "Boxer"
}

Response 201:
{
  "message": "Véhicule créé avec succès",
  "vehicule": {
    "id": 4,
    "nom": "Peugeot Boxer",
    ...
  }
}
```

#### Mettre à jour un véhicule (authentifié)
```http
PUT /vehicules/:id
Authorization: Bearer [TOKEN]
Content-Type: application/json

{
  "nom": "Peugeot Boxer Modifié",
  "type": "Utilitaire",
  "marque": "Peugeot",
  "modele": "Boxer",
  "statut": "actif"
}

Response 200:
{
  "message": "Véhicule mis à jour",
  "vehicule": { ... }
}
```

#### Supprimer un véhicule (authentifié)
```http
DELETE /vehicules/:id
Authorization: Bearer [TOKEN]

Response 200:
{
  "message": "Véhicule supprimé"
}
```

---

### Positions GPS

#### Enregistrer une position
```http
POST /vehicules/:id/position
Content-Type: application/json

{
  "latitude": 48.8566,
  "longitude": 2.3522,
  "vitesse": 45.5,
  "direction": "N",
  "precision": 50
}

Response 201:
{
  "message": "Position enregistrée",
  "position": {
    "id": 123,
    "date_gps": "2026-03-03T10:35:00Z"
  }
}
```

#### Récupérer l'historique d'un véhicule
```http
GET /vehicules/:id/historique?heures=24

Response 200:
[
  {
    "id": 120,
    "latitude": 48.8540,
    "longitude": 2.3495,
    "vitesse": 42.3,
    "direction": "E",
    "date_gps": "2026-03-03T09:00:00Z"
  },
  {
    "id": 121,
    "latitude": 48.8555,
    "longitude": 2.3510,
    "vitesse": 48.2,
    "direction": "NE",
    "date_gps": "2026-03-03T10:00:00Z"
  }
]
```

---

### Recherche Géographique

#### Rechercher par proximité (rayon)
```http
GET /vehicules/recherche/proximite?lat=5.3453&lng=-4.0244&rayon=5000

Response 200:
[
  {
    "id": 1,
    "nom": "Renault Express 1",
    "immatriculation": "AM-123-EI",
    "type": "Utilitaire Léger",
    "latitude": 48.8566,
    "longitude": 2.3522,
    "distance": 3200.5,
    "vitesse": 45.5,
    "date_gps": "2026-03-03T10:30:00Z"
  }
]
```

#### Trouver le véhicule le plus proche
```http
GET /vehicules/proche?lat=5.3453&lng=-4.0244

Response 200:
{
  "id": 2,
  "nom": "Citroën Berlingo 2",
  "immatriculation": "BX-456-EI",
  "distance": 2500.3,
  "latitude": 48.8595,
  "longitude": 2.3485,
  "vitesse": 52.3,
  "date_gps": "2026-03-03T10:30:00Z"
}
```

---

### 📊 Statistiques

#### Statistiques d'un véhicule
```http
GET /vehicules/:id/statistiques?jours=7

Response 200:
{
  "nombre_positions": 1440,
  "vitesse_moyenne": 42.5,
  "vitesse_max": 85.2,
  "vitesse_min": 0,
  "premiere_position": "2026-02-25T10:00:00Z",
  "derniere_position": "2026-03-03T10:30:00Z"
}
```

---

## 🗄️ Base de Données

### Schéma Principal

#### Table `utilisateurs`
```sql
id SERIAL PRIMARY KEY
email VARCHAR(255) NOT NULL UNIQUE
password_hash VARCHAR(255) NOT NULL
nom VARCHAR(100)
role VARCHAR(50) DEFAULT 'user'
actif BOOLEAN DEFAULT true
date_creation TIMESTAMP DEFAULT NOW()
date_modification TIMESTAMP DEFAULT NOW()
```

#### Table `vehicules`
```sql
id SERIAL PRIMARY KEY
nom VARCHAR(100) NOT NULL
immatriculation VARCHAR(20) NOT NULL UNIQUE
type VARCHAR(50)
marque VARCHAR(100)
modele VARCHAR(100)
proprietaire_id INTEGER REFERENCES utilisateurs(id)
statut VARCHAR(50) DEFAULT 'actif'
date_creation TIMESTAMP DEFAULT NOW()
date_modification TIMESTAMP DEFAULT NOW()
```

#### Table `positions` (PostGIS)
```sql
id SERIAL PRIMARY KEY
vehicule_id INTEGER NOT NULL REFERENCES vehicules(id)
geom GEOMETRY(Point, 4326) NOT NULL              -- Latitude/Longitude
vitesse DECIMAL(5, 2)
direction VARCHAR(10)
precision INTEGER
date_gps TIMESTAMP NOT NULL
date_enregistrement TIMESTAMP DEFAULT NOW()

-- INDEXES
CREATE INDEX idx_positions_geom ON positions USING GIST(geom);
CREATE INDEX idx_positions_date ON positions(date_gps DESC);
CREATE INDEX idx_positions_vehicule_date ON positions(vehicule_id, date_gps DESC);
```

#### Table `trajets`
```sql
id SERIAL PRIMARY KEY
vehicule_id INTEGER NOT NULL REFERENCES vehicules(id)
date_debut TIMESTAMP NOT NULL
date_fin TIMESTAMP
distance_km DECIMAL(10, 2)
vitesse_moyenne DECIMAL(5, 2)
vitesse_max DECIMAL(5, 2)
route GEOMETRY(LineString, 4326)                 -- Chemin complet
nombre_points INTEGER
date_creation TIMESTAMP DEFAULT NOW()

-- INDEXES
CREATE INDEX idx_trajets_vehicule ON trajets(vehicule_id);
CREATE INDEX idx_trajets_date ON trajets(date_debut DESC);
```

#### Table `zones_geographiques`
```sql
id SERIAL PRIMARY KEY
nom VARCHAR(100) NOT NULL
type VARCHAR(50)
description TEXT
geom GEOMETRY(Polygon, 4326)
date_creation TIMESTAMP DEFAULT NOW()

-- INDEX spatial
CREATE INDEX idx_zones_geom ON zones_geographiques USING GIST(geom);
```

### Requêtes PostGIS Principales

#### Distance entre deux points (en mètres)
```sql
SELECT ST_Distance(geom::geography, ST_MakePoint(-4.0244, 5.3453)::geography) as distance
FROM positions
WHERE vehicule_id = 1;
```

#### Véhicules dans un rayon (5km)
```sql
SELECT v.nom, ST_Distance(p.geom::geography, ST_MakePoint(-4.0244, 5.3453)::geography)
FROM vehicules v
JOIN positions p ON v.id = p.vehicule_id
WHERE ST_DWithin(p.geom::geography, ST_MakePoint(-4.0244, 5.3453)::geography, 5000);
```

#### Créer un polyline depuis l'historique
```sql
SELECT ST_MakeLine(ARRAY_AGG(geom ORDER BY date_gps))
FROM positions
WHERE vehicule_id = 1 AND date_gps > NOW() - interval '24 hours';
```

---

## 🚀 Déploiement

### Déploiement en Production

#### 1. Variables d'environnement sécurisées
```env
# Modifier JWT_SECRET et DB_PASSWORD
JWT_SECRET=[GENEREZ_UNE_CLE_ALEATOIRE_LONGUE]
DB_PASSWORD=[MOT_DE_PASSE_FORT]
NODE_ENV=production
```

#### 2. Build frontend
```bash
cd client
npm run build
# Crée un dossier `build/` prêt pour déploiement
```

#### 3. Servir le frontend depuis Node.js (optionnel)
```javascript
// Dans index.js du serveur
app.use(express.static('../client/build'));
```

#### 4. Déploiement recommandé
- **Backend** : Heroku, Railway, DigitalOcean, AWS
- **Frontend** : Vercel, Netlify, GitHub Pages
- **Base de données** : AWS RDS, Heroku Postgres, DigitalOcean Managed Databases

---

## 🧪 Tests

### Test de l'API avec cURL

```bash
# Inscription
curl -X POST http://localhost:5000/api/auth/inscription \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","motDePasse":"test123","nom":"Test User"}'

# Connexion
curl -X POST http://localhost:5000/api/auth/connexion \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","motDePasse":"test123"}'

# Lister véhicules
curl http://localhost:5000/api/vehicules/liste

# Créer véhicule (remplacer TOKEN)
curl -X POST http://localhost:5000/api/vehicules \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"nom":"Test Vehicle","immatriculation":"AB-123-CD","type":"UTL"}'
```

---

## 📝 Code Quality

### Bonnes pratiques implémentées

✅ **Architecture en couches** : Routes → Controllers → Services → DB
✅ **Gestion d'erreurs** : Try/catch, messages d'erreur explicites
✅ **Validation** : Vérification des paramètres d'entrée
✅ **Sécurité** : JWT, BCryptJS, CORS
✅ **Commentaires** : JSDoc pour toutes les fonctions
✅ **Indexation DB** : Indexes spatial et temporel pour performances
✅ **Responsive Design** : Interface adaptée mobile et desktop

---

## 🐛 Troubleshooting

### Error: ENOENT: no such file or directory, open '.env'
**Solution** : Créer le fichier `.env` avec les variables requises

### Error: connect ECONNREFUSED 127.0.0.1:5432
**Solution** : PostgreSQL n'est pas en cours d'exécution
```bash
# macOS
brew services start postgresql

# Linux
sudo systemctl start postgresql

# Windows : Démarrer le service depuis Services.msc
```

### Error: "CREATE EXTENSION postgis" failed
**Solution** : PostGIS n'est pas installé
```bash
# PostgreSQL doit être installé avec le package PostGIS
# Réinstaller en vérifiant que PostGIS est coché
```

### Error: CORS policy blocked request
**Solution** : Vérifier que `CORS_ORIGIN` dans `.env` correspond à l'URL du frontend

---

## 📄 Licences et Attribution

- **OpenStreetMap** : https://www.openstreetmap.org/copyright
- **Leaflet** : https://leafletjs.com/
- **PostgreSQL** : https://www.postgresql.org/
- **PostGIS** : https://postgis.net/

---

## 👥 Auteurs

EIT3 - Projet Système d'Information Géographique

---

## 📞 Support

Pour toute question ou problème :
1. Consultez cette documentation
2. Vérifiez les logs de la console
3. Vérifiez les erreurs dans les DevTools du navigateur (F12)

---

**Dernière mise à jour** : Mars 2026  
**Version** : 1.0.0
