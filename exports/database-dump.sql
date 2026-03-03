
CREATE EXTENSION IF NOT EXISTS postgis;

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

CREATE INDEX IF NOT EXISTS idx_positions_geom ON positions USING GIST(geom);
CREATE INDEX IF NOT EXISTS idx_positions_date ON positions(date_gps DESC);
CREATE INDEX IF NOT EXISTS idx_positions_vehicule_date ON positions(vehicule_id, date_gps DESC);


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

CREATE INDEX IF NOT EXISTS idx_trajets_vehicule ON trajets(vehicule_id);
CREATE INDEX IF NOT EXISTS idx_trajets_date ON trajets(date_debut DESC);


CREATE TABLE IF NOT EXISTS evenements (
    id SERIAL PRIMARY KEY,
    vehicule_id INTEGER NOT NULL REFERENCES vehicules(id) ON DELETE CASCADE,
    type_evenement VARCHAR(50),
    description TEXT,
    geom GEOMETRY(Point, 4326),
    date_evenement TIMESTAMP NOT NULL,
    date_creation TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_evenements_geom ON evenements USING GIST(geom);
CREATE INDEX IF NOT EXISTS idx_evenements_date ON evenements(date_evenement DESC);
CREATE INDEX IF NOT EXISTS idx_evenements_vehicule ON evenements(vehicule_id);


CREATE TABLE IF NOT EXISTS zones_geographiques (
    id SERIAL PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    type VARCHAR(50),
    description TEXT,
    geom GEOMETRY(Polygon, 4326),
    date_creation TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_zones_geom ON zones_geographiques USING GIST(geom);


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

DROP VIEW IF EXISTS v_dernieres_positions;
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

-- Vue: flotte temps réel
DROP VIEW IF EXISTS v_flotte_temps_reel;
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
    COALESCE(p.direction, 'N/A') as direction,
    COALESCE(p.date_gps, NOW()) as date_gps,
    CASE 
        WHEN p.date_gps > NOW() - INTERVAL '15 minutes' THEN 'connecté'
        ELSE 'déconnecté'
    END as statut_connexion
FROM vehicules v
LEFT JOIN positions p ON v.id = p.vehicule_id
ORDER BY v.nom;

