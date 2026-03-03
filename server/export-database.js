/**
 * Script pour exporter la base de données PostgreSQL vers un fichier SQL.
 * 
 * Usage:
 *  node export-database.js
 * 
 * Cela génère un dump complet (schéma + données) dans `../exports/database-dump.sql`
 * Utilise soit pg_dump si disponible, soit une extraction manuelle via le driver pg.
 */

const path = require('path');
const fs = require('fs');
const { spawnSync } = require('child_process');
const { Client } = require('pg');
require('dotenv').config();

const dbHost = process.env.DB_HOST || 'localhost';
const dbPort = process.env.DB_PORT || 5432;
const dbName = process.env.DB_NAME || 'sig_fleet';
const dbUser = process.env.DB_USER || 'postgres';
const dbPassword = process.env.DB_PASSWORD || 'postgres';

// Créer le répertoire exports s'il n'existe pas
const exportsDir = path.join(__dirname, '..', 'exports');
if (!fs.existsSync(exportsDir)) {
  fs.mkdirSync(exportsDir, { recursive: true });
}

const outputFile = path.join(exportsDir, 'database-dump.sql');

console.log('🗄️  Export de la base de données en cours...');
console.log(`Destination: ${outputFile}`);

// Essayer d'abord avec pg_dump s'il est disponible
const tryPgDump = () => {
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

  if (!result.error && result.status === 0) {
    fs.writeFileSync(outputFile, result.stdout, 'utf8');
    return true;
  }
  return false;
};

// Fallback: extraction manuelle via le driver pg
const manualExport = async () => {
  const client = new Client({
    host: dbHost,
    port: dbPort,
    database: dbName,
    user: dbUser,
    password: dbPassword
  });

  try {
    await client.connect();
    
    let sqlContent = '-- SIG Fleet-Tracking Database Dump\n';
    sqlContent += `-- Generated on ${new Date().toISOString()}\n`;
    sqlContent += '-- Using manual export (pg driver)\n\n';

    // Récupérer le schéma et les données
    sqlContent += '-- Enable PostGIS extension\n';
    sqlContent += 'CREATE EXTENSION IF NOT EXISTS postgis;\n\n';

    // Récupérer les tables
    const tablesRes = await client.query(`
      SELECT tablename FROM pg_tables 
      WHERE schemaname = 'public'
      ORDER BY tablename
    `);

    for (const tableRow of tablesRes.rows) {
      const tableName = tableRow.tablename;
      
      // Récupérer la définition de la table
      const defRes = await client.query(`
        SELECT column_name, data_type, is_nullable, column_default
        FROM information_schema.columns
        WHERE table_name = $1
        ORDER BY ordinal_position
      `, [tableName]);

      sqlContent += `\n-- Table: ${tableName}\n`;
      sqlContent += `CREATE TABLE IF NOT EXISTS ${tableName} (\n`;
      
      const columns = defRes.rows.map(col => {
        let colDef = `  ${col.column_name} ${col.data_type}`;
        if (col.column_default) colDef += ` DEFAULT ${col.column_default}`;
        if (col.is_nullable === 'NO') colDef += ' NOT NULL';
        return colDef;
      }).join(',\n');
      
      sqlContent += columns + '\n);\n';

      // Récupérer les données
      const dataRes = await client.query(`SELECT * FROM ${tableName}`);
      if (dataRes.rows.length > 0) {
        sqlContent += `\n-- Data for table: ${tableName}\n`;
        for (const row of dataRes.rows) {
          const cols = Object.keys(row);
          const vals = Object.values(row).map(v => {
            if (v === null) return 'NULL';
            if (typeof v === 'string') return `'${v.replace(/'/g, "''")}'`;
            if (typeof v === 'object') return `'${JSON.stringify(v).replace(/'/g, "''")}'`;
            return v;
          });
          sqlContent += `INSERT INTO ${tableName} (${cols.join(', ')}) VALUES (${vals.join(', ')});\n`;
        }
      }
    }

    fs.writeFileSync(outputFile, sqlContent, 'utf8');
    await client.end();
    return true;
  } catch (error) {
    console.error('❌ Erreur lors de l\'export manuel:', error.message);
    return false;
  }
};

// Exécuter l'export
(async () => {
  let success = tryPgDump();
  
  if (!success) {
    console.log('⚠️  pg_dump non trouvé, utilisation de l\'extraction manuelle...');
    success = await manualExport();
  }

  if (success) {
    const stats = fs.statSync(outputFile);
    console.log('✅ Export réussi!');
    console.log(`📄 Fichier sauvegardé: ${outputFile}`);
    console.log(`📊 Taille: ${(stats.size / 1024).toFixed(2)} KB`);
  } else {
    console.error('❌ L\'export a échoué.');
    process.exit(1);
  }
})();

