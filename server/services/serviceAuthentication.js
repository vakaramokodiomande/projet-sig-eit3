/**
 * Service d'authentification
 * @file services/serviceAuthentication.js
 */

const bcryptjs = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

/**
 * Créer un nouvel utilisateur
 */
exports.creerUtilisateur = async (email, motDePasse, nom = '') => {
    try {
        // Vérifier si l'utilisateur existe déjà
        const utilisateurExistant = await pool.query(
            'SELECT * FROM utilisateurs WHERE email = $1',
            [email]
        );

        if (utilisateurExistant.rows.length > 0) {
            throw new Error('Email déjà utilisé');
        }

        // Hasher le mot de passe
        const salt = await bcryptjs.genSalt(10);
        const passwordHash = await bcryptjs.hash(motDePasse, salt);

        // Insérer l'utilisateur
        const resultat = await pool.query(
            `INSERT INTO utilisateurs (email, password_hash, nom, role) 
             VALUES ($1, $2, $3, 'user') 
             RETURNING id, email, nom, role`,
            [email, passwordHash, nom]
        );

        return resultat.rows[0];
    } catch (erreur) {
        throw erreur;
    }
};

/**
 * Authentifier un utilisateur par email et mot de passe
 */
exports.authentifierUtilisateur = async (email, motDePasse) => {
    try {
        const resultat = await pool.query(
            'SELECT * FROM utilisateurs WHERE email = $1',
            [email]
        );

        if (resultat.rows.length === 0) {
            throw new Error('Email ou mot de passe incorrect');
        }

        const utilisateur = resultat.rows[0];

        // Vérifier le mot de passe
        const motDePasseValide = await bcryptjs.compare(motDePasse, utilisateur.password_hash);

        if (!motDePasseValide) {
            throw new Error('Email ou mot de passe incorrect');
        }

        if (!utilisateur.actif) {
            throw new Error('Compte désactivé');
        }

        // Créer le token JWT
        const token = jwt.sign(
            {
                id: utilisateur.id,
                email: utilisateur.email,
                role: utilisateur.role
            },
            process.env.JWT_SECRET || 'secret',
            { expiresIn: '24h' }
        );

        return {
            token,
            utilisateur: {
                id: utilisateur.id,
                email: utilisateur.email,
                nom: utilisateur.nom,
                role: utilisateur.role
            }
        };
    } catch (erreur) {
        throw erreur;
    }
};

/**
 * Récupérer un utilisateur par ID
 */
exports.obtenirUtilisateur = async (id) => {
    try {
        const resultat = await pool.query(
            'SELECT id, email, nom, role, actif FROM utilisateurs WHERE id = $1',
            [id]
        );

        if (resultat.rows.length === 0) {
            throw new Error('Utilisateur non trouvé');
        }

        return resultat.rows[0];
    } catch (erreur) {
        throw erreur;
    }
};
