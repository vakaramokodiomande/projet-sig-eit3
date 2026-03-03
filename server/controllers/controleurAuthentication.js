/**
 * Contrôleur d'authentification
 * @file controllers/controleurAuthentication.js
 */

const serviceAuth = require('../services/serviceAuthentication');

/**
 * Inscription d'un nouveau utilisateur
 */
exports.inscription = async (req, res) => {
    const { email, motDePasse, nom } = req.body;

    // Validation basique
    if (!email || !motDePasse) {
        return res.status(400).json({ 
            message: 'Email et mot de passe requis' 
        });
    }

    if (motDePasse.length < 6) {
        return res.status(400).json({ 
            message: 'Le mot de passe doit contenir au moins 6 caractères' 
        });
    }

    try {
        const utilisateur = await serviceAuth.creerUtilisateur(email, motDePasse, nom);
        res.status(201).json({
            message: 'Utilisateur créé avec succès',
            utilisateur
        });
    } catch (erreur) {
        res.status(400).json({ message: erreur.message });
    }
};

/**
 * Connexion d'un utilisateur
 */
exports.connexion = async (req, res) => {
    const { email, motDePasse } = req.body;

    if (!email || !motDePasse) {
        return res.status(400).json({ 
            message: 'Email et mot de passe requis' 
        });
    }

    try {
        const resultat = await serviceAuth.authentifierUtilisateur(email, motDePasse);
        res.status(200).json({
            message: 'Connexion réussie',
            ...resultat
        });
    } catch (erreur) {
        res.status(401).json({ message: erreur.message });
    }
};

/**
 * Récupérer le profil de l'utilisateur connecté
 */
exports.obtenirProfil = async (req, res) => {
    try {
        const utilisateur = await serviceAuth.obtenirUtilisateur(req.utilisateur.id);
        res.status(200).json(utilisateur);
    } catch (erreur) {
        res.status(404).json({ message: erreur.message });
    }
};
