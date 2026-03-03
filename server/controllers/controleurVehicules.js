/**
 * Contrôleur pour la gestion des véhicules et positions GPS
 * @file controllers/controleurVehicules.js
 */

const serviceVehicules = require('../services/serviceVehicule');

/**
 * GET /api/vehicules/liste
 * Récupérer la liste de tous les véhicules avec leurs dernières positions
 */
exports.listerVehicules = async (requete, reponse) => {
    try {
        const resultats = await serviceVehicules.recupererTouteLaFlotte();
        reponse.status(200).json(resultats);
    } catch (erreur) {
        reponse.status(500).json({ message: "Erreur lors de la récupération des véhicules", erreur: erreur.message });
    }
};

/**
 * GET /api/vehicules/:id
 * Récupérer un véhicule spécifique
 */
exports.obtenirVehicule = async (requete, reponse) => {
    const { id } = requete.params;
    
    try {
        const vehicule = await serviceVehicules.obtenirVehicule(id);
        reponse.status(200).json(vehicule);
    } catch (erreur) {
        reponse.status(404).json({ message: erreur.message });
    }
};

/**
 * POST /api/vehicules
 * Créer un nouveau véhicule
 */
exports.creerVehicule = async (requete, reponse) => {
    const { nom, immatriculation, type, marque, modele } = requete.body;
    const proprietaireId = requete.utilisateur?.id || null;

    // Validation
    if (!nom || !immatriculation) {
        return reponse.status(400).json({ 
            message: "Nom et immatriculation requis" 
        });
    }

    try {
        const vehicule = await serviceVehicules.creerVehicule(
            nom, immatriculation, type, marque, modele, proprietaireId
        );
        reponse.status(201).json({
            message: "Véhicule créé avec succès",
            vehicule
        });
    } catch (erreur) {
        reponse.status(400).json({ message: erreur.message });
    }
};

/**
 * PUT /api/vehicules/:id
 * Mettre à jour un véhicule
 */
exports.mettreAJourVehicule = async (requete, reponse) => {
    const { id } = requete.params;
    const { nom, type, marque, modele, statut } = requete.body;

    if (!nom) {
        return reponse.status(400).json({ message: "Nom requis" });
    }

    try {
        const vehicule = await serviceVehicules.mettreAJourVehicule(
            id, nom, type, marque, modele, statut || 'actif'
        );
        reponse.status(200).json({
            message: "Véhicule mis à jour",
            vehicule
        });
    } catch (erreur) {
        reponse.status(400).json({ message: erreur.message });
    }
};

/**
 * DELETE /api/vehicules/:id
 * Supprimer un véhicule
 */
exports.supprimerVehicule = async (requete, reponse) => {
    const { id } = requete.params;

    try {
        await serviceVehicules.supprimerVehicule(id);
        reponse.status(200).json({ message: "Véhicule supprimé" });
    } catch (erreur) {
        reponse.status(404).json({ message: erreur.message });
    }
};

/**
 * POST /api/vehicules/:id/position
 * Enregistrer une nouvelle position GPS pour un véhicule
 */
exports.enregistrerPosition = async (requete, reponse) => {
    const { id } = requete.params;
    const { latitude, longitude, vitesse, direction, precision } = requete.body;

    if (!latitude || !longitude) {
        return reponse.status(400).json({ 
            message: "Latitude et longitude requises" 
        });
    }

    try {
        const position = await serviceVehicules.enregistrerPosition(
            id, latitude, longitude, vitesse, direction, precision
        );
        reponse.status(201).json({
            message: "Position enregistrée",
            position
        });
    } catch (erreur) {
        reponse.status(400).json({ message: erreur.message });
    }
};

/**
 * GET /api/vehicules/:id/historique
 * Récupérer l'historique des positions (polyline)
 */
exports.obtenirHistorique = async (requete, reponse) => {
    const { id } = requete.params;
    const { heures = 24 } = requete.query;
    
    try {
        const traces = await serviceVehicules.recupererTracesGPS(id, parseInt(heures));
        reponse.status(200).json(traces);
    } catch (erreur) {
        reponse.status(500).json({ message: "Erreur lors du chargement de l'historique" });
    }
};

// Ce point de terminaison est utilisé par la carte pour localiser des
// véhicules autour d'un point donné. Les paramètres `lat` et `lng` proviennent
// généralement de la fonction de géolocalisation du navigateur (ou d'un clic
// sur la carte). Le `rayon` est exprimé en mètres. Le service exécute en
// base une requête PostGIS du type ST_DWithin afin de filtrer les positions
// contenues dans le cercle de recherche.
exports.rechercherProche = async (requete, reponse) => {
    const { lat, lng, rayon = 5000 } = requete.query;
    
    if (!lat || !lng) {
        return reponse.status(400).json({ 
            message: "Paramètres lat et lng requis" 
        });
    }

    try {
        const zones = await serviceVehicules.rechercheSpatiale(
            parseFloat(lat), 
            parseFloat(lng), 
            parseInt(rayon)
        );
        reponse.status(200).json(zones);
    } catch (erreur) {
        reponse.status(500).json({ message: "Erreur lors de la recherche géographique" });
    }
};

/**
 * GET /api/vehicules/proche
 * Récupérer le véhicule le plus proche d'une position
 */
exports.obtenirVehiculeProche = async (requete, reponse) => {
    const { lat, lng } = requete.query;
    
    if (!lat || !lng) {
        return reponse.status(400).json({ 
            message: "Paramètres lat et lng requis" 
        });
    }

    try {
        const vehicule = await serviceVehicules.trouverVehiculeProche(
            parseFloat(lat),
            parseFloat(lng)
        );
        reponse.status(200).json(vehicule);
    } catch (erreur) {
        reponse.status(404).json({ message: erreur.message });
    }
};

/**
 * GET /api/vehicules/:id/statistiques
 * Récupérer les statistiques d'un véhicule
 */
exports.obtenirStatistiques = async (requete, reponse) => {
    const { id } = requete.params;
    const { jours = 7 } = requete.query;

    try {
        const stats = await serviceVehicules.obtenirStatistiquesVehicule(id, parseInt(jours));
        reponse.status(200).json(stats);
    } catch (erreur) {
        reponse.status(500).json({ message: "Erreur lors du calcul des statistiques" });
    }
};