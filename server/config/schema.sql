/**
 * Script de création du schéma de base de données
 * À exécuter une seule fois pour initialiser la base
 * 
 * Prérequis:
 * 1. PostgreSQL installé
 * 2. Extension PostGIS activée
 * 3. Base de données 'sig_flotte_eit3' créée
 */

-- Activation de l'extension PostGIS si elle n'existe pas
CREATE EXTENSION IF NOT EXISTS postgis;

-- Table des utilisateurs
CREATE TABLE IF NOT EXISTS utilisateurs (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    nom VARCHAR(100),
    role VARCHAR(50) DEFAULT 'user',
    actif BOOLEAN DEFAULT true,
    date_creation TIMESTAMP DEFAULT NOW(),
    date_modification TIMESTAMP DEFAULT NOW()
);

-- Table des véhicules
CREATE TABLE IF NOT EXISTS vehicules (
    id SERIAL PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    immatriculation VARCHAR(20) NOT NULL UNIQUE,
    type VARCHAR(50),
    marque VARCHAR(100),
    modele VARCHAR(100),
    numero_serie VARCHAR(100),
    proprietaire_id INTEGER REFERENCES utilisateurs(id),
    statut VARCHAR(50) DEFAULT 'actif',
    date_creation TIMESTAMP DEFAULT NOW(),
    date_modification TIMESTAMP DEFAULT NOW()
);

-- Table des positions GPS (enregistrement temps réel)
CREATE TABLE IF NOT EXISTS positions (
    id SERIAL PRIMARY KEY,
    vehicule_id INTEGER NOT NULL REFERENCES vehicules(id) ON DELETE CASCADE,
    geom GEOMETRY(Point, 4326) NOT NULL,
    vitesse DECIMAL(5, 2),
    direction VARCHAR(10),
    precision INTEGER,
    date_gps TIMESTAMP NOT NULL,
    date_enregistrement TIMESTAMP DEFAULT NOW()
);

-- Index spatial sur la géométrie pour des requêtes rapides
CREATE INDEX idx_positions_geom ON positions USING GIST(geom);

-- Index temporel pour les requêtes d'historique
CREATE INDEX idx_positions_date ON positions(date_gps DESC);

-- Index composite pour recherche par véhicule et date
CREATE INDEX idx_positions_vehicule_date ON positions(vehicule_id, date_gps DESC);

-- Table d'historique des trajets (agrégation pour affichage)
CREATE TABLE IF NOT EXISTS trajets (
    id SERIAL PRIMARY KEY,
    vehicule_id INTEGER NOT NULL REFERENCES vehicules(id) ON DELETE CASCADE,
    date_debut TIMESTAMP NOT NULL,
    date_fin TIMESTAMP,
    distance_km DECIMAL(10, 2),
    vitesse_moyenne DECIMAL(5, 2),
    vitesse_max DECIMAL(5, 2),
    route GEOMETRY(LineString, 4326),
    nombre_points INTEGER,
    date_creation TIMESTAMP DEFAULT NOW()
);

-- Index pour recherche rapide des trajets
CREATE INDEX idx_trajets_vehicule ON trajets(vehicule_id);
CREATE INDEX idx_trajets_date ON trajets(date_debut DESC);

-- Table des événements de géolocalisation
CREATE TABLE IF NOT EXISTS evenements (
    id SERIAL PRIMARY KEY,
    vehicule_id INTEGER NOT NULL REFERENCES vehicules(id) ON DELETE CASCADE,
    type_evenement VARCHAR(50),
    description TEXT,
    geom GEOMETRY(Point, 4326),
    date_evenement TIMESTAMP NOT NULL,
    date_creation TIMESTAMP DEFAULT NOW()
);

-- Index spatial et temporel pour les événements
CREATE INDEX idx_evenements_geom ON evenements USING GIST(geom);
CREATE INDEX idx_evenements_date ON evenements(date_evenement DESC);
CREATE INDEX idx_evenements_vehicule ON evenements(vehicule_id);

-- Table des zones géographiques (zones de service, dépôts, etc.)
CREATE TABLE IF NOT EXISTS zones_geographiques (
    id SERIAL PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    type VARCHAR(50),
    description TEXT,
    geom GEOMETRY(Polygon, 4326),
    date_creation TIMESTAMP DEFAULT NOW()
);

-- Index spatial sur les zones
CREATE INDEX idx_zones_geom ON zones_geographiques USING GIST(geom);

-- Table de logs pour audit
CREATE TABLE IF NOT EXISTS logs_audit (
    id SERIAL PRIMARY KEY,
    utilisateur_id INTEGER REFERENCES utilisateurs(id),
    action VARCHAR(100),
    table_name VARCHAR(100),
    record_id INTEGER,
    ancien_contenu JSONB,
    nouveau_contenu JSONB,
    date_action TIMESTAMP DEFAULT NOW()
);

-- Vues útiles pour les requêtes courantes

-- Vue des positions les plus récentes par véhicule
CREATE VIEW v_dernieres_positions AS
SELECT DISTINCT ON (v.id)
    v.id,
    v.nom,
    v.immatriculation,
    v.statut,
    ST_Y(p.geom) as latitude,
    ST_X(p.geom) as longitude,
    p.vitesse,
    p.direction,
    p.date_gps,
    p.precision
FROM vehicules v
LEFT JOIN positions p ON v.id = p.vehicule_id
ORDER BY v.id, p.date_gps DESC;

-- Vue des véhicules et leur dernière position avec distance calculée
CREATE VIEW v_flotte_temps_reel AS
SELECT 
    v.id,
    v.nom,
    v.immatriculation,
    v.type,
    v.statut,
    COALESCE(ST_Y(p.geom), 0) as latitude,
    COALESCE(ST_X(p.geom), 0) as longitude,
    COALESCE(p.vitesse, 0) as vitesse,
    p.date_gps,
    CASE 
        WHEN NOW() - p.date_gps < interval '5 minutes' THEN 'en_ligne'
        WHEN NOW() - p.date_gps < interval '30 minutes' THEN 'hors_ligne'
        ELSE 'inactif'
    END as statut_connexion
FROM vehicules v
LEFT JOIN (
    SELECT DISTINCT ON (vehicule_id) * FROM positions 
    ORDER BY vehicule_id, date_gps DESC
) p ON v.id = p.vehicule_id;

-- Permissions par défaut (adapter selon les besoins)
-- GRANT SELECT ON v_dernieres_positions TO app_user;
-- GRANT SELECT ON v_flotte_temps_reel TO app_user;

-- Les données de test (utilisateurs avec hash valides) sont insérées via setup-db.js

