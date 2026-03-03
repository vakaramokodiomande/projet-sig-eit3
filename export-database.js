/**
 * Script pour exporter la base de données PostgreSQL vers un fichier SQL.
 * 
 * Usage:
 *  node export-database.js
 * 
 * Cela génère un dump complet (schéma + données) dans `exports/database-dump.sql`
 */

const { spawnSync } = require('child_process');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const dbHost = process.env.DB_HOST || 'localhost';
const dbPort = process.env.DB_PORT || 5432;
const dbName = process.env.DB_NAME || 'sig_fleet';
const dbUser = process.env.DB_USER || 'postgres';
const dbPassword = process.env.DB_PASSWORD || 'postgres';

// Créer le répertoire exports s'il n'existe pas
const exportsDir = path.join(__dirname, 'exports');
if (!fs.existsSync(exportsDir)) {
  fs.mkdirSync(exportsDir);
}

const outputFile = path.join(exportsDir, 'database-dump.sql');

console.log('🗄️  Export de la base de données en cours...');
console.log(`Destination: ${outputFile}`);

// Utiliser pg_dump pour exporter la base de données
const result = spawnSync('pg_dump', [
  `-h`, dbHost,
  `-p`, dbPort.toString(),
  `-U`, dbUser,
  `-d`, dbName,
  `--verbose`,
  `--no-password`
], {
  encoding: 'utf8',
  stdio: ['pipe', 'pipe', 'pipe'],
  env: { ...process.env, PGPASSWORD: dbPassword }
});

if (result.error) {
  console.error('❌ Erreur lors de l\'export:', result.error.message);
  console.error('Assurez-vous que PostgreSQL est installé et que pg_dump est disponible.');
  process.exit(1);
}

if (result.status !== 0) {
  console.error('❌ pg_dump a retourné un code d\'erreur:', result.status);
  if (result.stderr) console.error(result.stderr);
  process.exit(1);
}

// Écrire le dump dans le fichier
fs.writeFileSync(outputFile, result.stdout, 'utf8');

console.log('✅ Export réussi!');
console.log(`📄 Fichier sauvegardé: ${outputFile}`);
console.log(`📊 Taille: ${(fs.statSync(outputFile).size / 1024).toFixed(2)} KB`);
