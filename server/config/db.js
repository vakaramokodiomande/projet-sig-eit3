/**
 * Configuration de la connexion PostgreSQL + PostGIS
 * @file db.js
 */

const { Pool } = require('pg');
require('dotenv').config();

// Créer le pool de connexions
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || 'sig_flotte_eit3',
});

// Tester la connexion
pool.on('connect', () => {
  console.log('✓ Connecté à la base de données PostgreSQL');
});

pool.on('error', (err) => {
  console.error('✗ Erreur de connexion à la base de données:', err);
});

module.exports = pool;
