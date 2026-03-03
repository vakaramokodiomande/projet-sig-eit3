const pool = require('../config/db');

exports.creerVehicule = async (nom, immatriculation, type, marque, modele, proprietaireId) => {
    const res = await pool.query(
        `INSERT INTO vehicules (nom, immatriculation, type, marque, modele, proprietaire_id, statut) 
         VALUES ($1, $2, $3, $4, $5, $6, 'actif') 
         RETURNING id, nom, immatriculation, type, marque, modele, statut, date_creation`,
        [nom, immatriculation, type, marque, modele, proprietaireId]
    );
    return res.rows[0];
};

exports.recupererTouteLaFlotte = async () => {
    const res = await pool.query(`
        SELECT 
            v.id,
            v.nom,
            v.immatriculation,
            v.type,
            v.marque,
            v.modele,
            v.statut,
            COALESCE(ST_Y(p.geom), 0) as latitude,
            COALESCE(ST_X(p.geom), 0) as longitude,
            COALESCE(p.vitesse, 0) as vitesse,
            COALESCE(p.direction, 'N') as direction,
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
        ) p ON v.id = p.vehicule_id
        ORDER BY v.nom
    `);
    return res.rows;
};

exports.obtenirVehicule = async (id) => {
    const res = await pool.query(`
        SELECT 
            v.id,
            v.nom,
            v.immatriculation,
            v.type,
            v.marque,
            v.modele,
            v.statut,
            COALESCE(ST_Y(p.geom), 0) as latitude,
            COALESCE(ST_X(p.geom), 0) as longitude,
            COALESCE(p.vitesse, 0) as vitesse,
            p.date_gps
        FROM vehicules v
        LEFT JOIN (
            SELECT DISTINCT ON (vehicule_id) * FROM positions 
            ORDER BY vehicule_id, date_gps DESC
        ) p ON v.id = p.vehicule_id
        WHERE v.id = $1
    `, [id]);
    
    if (res.rows.length === 0) {
        throw new Error('Véhicule non trouvé');
    }
    return res.rows[0];
};

exports.mettreAJourVehicule = async (id, nom, type, marque, modele, statut) => {
    const res = await pool.query(
        `UPDATE vehicules 
         SET nom = $1, type = $2, marque = $3, modele = $4, statut = $5, date_modification = NOW()
         WHERE id = $6
         RETURNING id, nom, immatriculation, type, marque, modele, statut, date_modification`,
        [nom, type, marque, modele, statut, id]
    );
    
    if (res.rows.length === 0) {
        throw new Error('Véhicule non trouvé');
    }
    return res.rows[0];
};

/**
 * Supprimer un véhicule
 */
exports.supprimerVehicule = async (id) => {
    const res = await pool.query(
        'DELETE FROM vehicules WHERE id = $1 RETURNING id',
        [id]
    );
    
    if (res.rows.length === 0) {
        throw new Error('Véhicule non trouvé');
    }
    return res.rows[0];
};

/**
 * Enregistrer une nouvelle position GPS pour un véhicule
 */
exports.enregistrerPosition = async (vehiculeId, latitude, longitude, vitesse, direction, precision) => {
    const res = await pool.query(
        `INSERT INTO positions (vehicule_id, geom, vitesse, direction, precision, date_gps) 
         VALUES ($1, ST_SetSRID(ST_MakePoint($3, $2), 4326), $4, $5, $6, NOW())
         RETURNING id, date_gps`,
        [vehiculeId, latitude, longitude, vitesse || 0, direction || 'N', precision || 100]
    );
    return res.rows[0];
};

/**
 * Récupérer l'historique des positions (traces GPS) d'un véhicule
 */
exports.recupererTracesGPS = async (vehiculeId, heures = 24) => {
    const res = await pool.query(`
        SELECT 
            id,
            ST_Y(geom) as latitude,
            ST_X(geom) as longitude,
            vitesse,
            direction,
            date_gps
        FROM positions
        WHERE vehicule_id = $1 
        AND date_gps > NOW() - interval '1 hour' * $2
        ORDER BY date_gps ASC
    `, [vehiculeId, heures]);
    
    return res.rows;
};

// Cette fonction interroge la base pour trouver tous les véhicules dont
// la dernière position connue se situe dans un cercle défini par un point
// (latitude, longitude) et un rayon en mètres. On utilise ST_DWithin de
// PostGIS, qui fonctionne sur des géométries de type geography pour tenir
// compte de la courbure de la Terre. Le résultat inclut la distance calculée
// afin de pouvoir classer les véhicules du plus proche au plus éloigné.
exports.rechercheSpatiale = async (latitude, longitude, rayonMetres = 5000) => {
    const res = await pool.query(`
        SELECT DISTINCT ON (v.id)
            v.id,
            v.nom,
            v.immatriculation,
            v.type,
            ST_Y(p.geom) as latitude,
            ST_X(p.geom) as longitude,
            ST_Distance(p.geom::geography, ST_MakePoint($2, $1)::geography) as distance,
            p.vitesse,
            p.date_gps
        FROM vehicules v
        JOIN positions p ON v.id = p.vehicule_id
        WHERE ST_DWithin(p.geom::geography, ST_MakePoint($2, $1)::geography, $3)
        ORDER BY v.id, p.date_gps DESC
        LIMIT 50
    `, [latitude, longitude, rayonMetres]);
    
    return res.rows;
};

/**
 * Trouver le véhicule le plus proche d'une position
 */
exports.trouverVehiculeProche = async (latitude, longitude) => {
    const res = await pool.query(`
        SELECT DISTINCT ON (v.id)
            v.id,
            v.nom,
            v.immatriculation,
            v.type,
            ST_Y(p.geom) as latitude,
            ST_X(p.geom) as longitude,
            ST_Distance(p.geom::geography, ST_MakePoint($2, $1)::geography) as distance,
            p.vitesse,
            p.date_gps
        FROM vehicules v
        JOIN positions p ON v.id = p.vehicule_id
        WHERE v.statut = 'actif'
        ORDER BY v.id, p.date_gps DESC
        ORDER BY distance ASC
        LIMIT 1
    `, [latitude, longitude]);
    
    if (res.rows.length === 0) {
        throw new Error('Aucun véhicule actif trouvé');
    }
    
    return res.rows[0];
};

/**
 * Récupérer les positions récentes (dernière heure)
 */
exports.recupererDernieresPositions = async () => {
    const res = await pool.query(`
        SELECT DISTINCT ON (vehicule_id) 
            v.id,
            v.nom, 
            v.immatriculation, 
            p.vitesse,
            ST_Y(p.geom) as latitude, 
            ST_X(p.geom) as longitude,
            p.date_gps
        FROM vehicules v
        JOIN positions p ON v.id = p.vehicule_id
        WHERE p.date_gps > NOW() - interval '1 hour'
        ORDER BY vehicule_id, p.date_gps DESC
    `);
    return res.rows;
};

/**
 * Obtenir les statistiques d'un véhicule
 */
exports.obtenirStatistiquesVehicule = async (vehiculeId, jours = 7) => {
    const res = await pool.query(`
        SELECT 
            COUNT(*) as nombre_positions,
            AVG(vitesse) as vitesse_moyenne,
            MAX(vitesse) as vitesse_max,
            MIN(vitesse) as vitesse_min,
            MIN(date_gps) as premiere_position,
            MAX(date_gps) as derniere_position
        FROM positions
        WHERE vehicule_id = $1 
        AND date_gps > NOW() - interval '1 day' * $2
    `, [vehiculeId, jours]);
    
    return res.rows[0] || {
        nombre_positions: 0,
        vitesse_moyenne: 0,
        vitesse_max: 0,
        vitesse_min: 0
    };
};

/**
 * Créer un trajet à partir des positions enregistrées
 */
exports.creerTrajet = async (vehiculeId) => {
    const res = await pool.query(`
        INSERT INTO trajets (vehicule_id, date_debut, date_fin, route, nombre_points)
        SELECT 
            $1,
            MIN(date_gps),
            MAX(date_gps),
            ST_MakeLine(ARRAY_AGG(geom ORDER BY date_gps)),
            COUNT(*)
        FROM positions
        WHERE vehicule_id = $1 AND date_gps > NOW() - interval '24 hours'
        RETURNING id, date_debut, date_fin, nombre_points
    `, [vehiculeId]);
    
    if (res.rows.length === 0) {
        throw new Error('Aucune position pour créer le trajet');
    }
    
    return res.rows[0];
};
