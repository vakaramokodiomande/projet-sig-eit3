/**
 * Routes pour la gestion des véhicules
 * @file routes/routesVehicules.js
 */

const express = require('express');
const router = express.Router();
const controleurVehicules = require('../controllers/controleurVehicules');
const { verifierToken } = require('../middlewares/auth');

/**
 * GET /api/vehicules/liste
 * Récupérer la liste de tous les véhicules
 */
router.get('/liste', controleurVehicules.listerVehicules);

/**
 * GET /api/vehicules/:id
 * Récupérer un véhicule spécifique
 */
router.get('/:id', controleurVehicules.obtenirVehicule);

/**
 * POST /api/vehicules
 * Créer un nouveau véhicule (authentification requise)
 */
router.post('/', verifierToken, controleurVehicules.creerVehicule);

/**
 * PUT /api/vehicules/:id
 * Mettre à jour un véhicule (authentification requise)
 */
router.put('/:id', verifierToken, controleurVehicules.mettreAJourVehicule);

/**
 * DELETE /api/vehicules/:id
 * Supprimer un véhicule (authentification requise)
 */
router.delete('/:id', verifierToken, controleurVehicules.supprimerVehicule);

/**
 * POST /api/vehicules/:id/position
 * Enregistrer une nouvelle position GPS
 */
router.post('/:id/position', controleurVehicules.enregistrerPosition);

/**
 * GET /api/vehicules/:id/historique
 * Récupérer l'historique des positions (traces)
 */
router.get('/:id/historique', controleurVehicules.obtenirHistorique);

/**
 * GET /api/vehicules/:id/statistiques
 * Récupérer les statistiques d'un véhicule
 */
router.get('/:id/statistiques', controleurVehicules.obtenirStatistiques);

/**
 * GET /api/vehicules/recherche/proximite
 * Rechercher les véhicules dans un rayon
 */
router.get('/recherche/proximite', controleurVehicules.rechercherProche);

/**
 * GET /api/vehicules/proche
 * Récupérer le véhicule le plus proche
 */
router.get('/proche', controleurVehicules.obtenirVehiculeProche);

module.exports = router;