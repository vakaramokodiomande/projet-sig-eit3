/**
 * Middleware d'authentification JWT
 * @file middlewares/auth.js
 */

const jwt = require('jsonwebtoken');

/**
 * Middleware pour vérifier le token JWT
 */
exports.verifierToken = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1]; // Bearer token

    if (!token) {
        return res.status(401).json({ message: 'Token manquant' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
        req.utilisateur = decoded;
        next();
    } catch (erreur) {
        return res.status(403).json({ message: 'Token invalide ou expiré' });
    }
};

/**
 * Middleware pour vérifier si l'utilisateur est administrateur
 */
exports.verifierAdmin = (req, res, next) => {
    if (req.utilisateur?.role !== 'admin') {
        return res.status(403).json({ message: 'Accès réservé aux administrateurs' });
    }
    next();
};
