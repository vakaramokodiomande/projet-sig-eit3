/**
 * Routes d'authentification
 * @file routes/routesAuthentication.js
 */

const express = require('express');
const router = express.Router();
const controleurAuth = require('../controllers/controleurAuthentication');
const { verifierToken } = require('../middlewares/auth');

/**
 * POST /api/auth/inscription
 * Créer un nouveau compte utilisateur
 */
router.post('/inscription', controleurAuth.inscription);

/**
 * POST /api/auth/connexion
 * Connexion avec email et mot de passe
 */
router.post('/connexion', controleurAuth.connexion);

/**
 * GET /api/auth/profil
 * Récupérer le profil de l'utilisateur connecté (protégé)
 */
router.get('/profil', verifierToken, controleurAuth.obtenirProfil);

module.exports = router;
