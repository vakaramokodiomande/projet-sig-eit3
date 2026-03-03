const path = require('path');
const { Pool } = require('pg');
const bcryptjs = require('bcryptjs');

// charger les variables depuis le .env à la racine du projet
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

// vérifier que les variables d'environnement nécessaires sont définies
['DB_HOST','DB_PORT','DB_USER','DB_PASSWORD','DB_NAME'].forEach(name => {
  if (!process.env[name]) {
    console.error(` Variable d'environnement manquante: ${name}`);
    process.exit(1);
  }
});

const pool = new Pool({
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT, 10) || 5432,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

async function setupDatabase() {
  const client = await pool.connect();
  try {
    console.log('Initialisation de la base de données...');

    // Si la table `utilisateurs` n'existe pas cela signifie que le schéma
    // n'a pas encore été importé. On charge alors le fichier schema.sql qui
    // contient toutes les instructions (CREATE TABLE, extensions, index, etc.).
    const { rows: exist } = await client.query(
      "SELECT to_regclass('public.utilisateurs') AS exists"
    );
    if (!exist[0].exists) {
      console.log('Schéma absent, import de server/config/schema.sql');
      const fs = require('fs');
      const schemaPath = path.resolve(__dirname, 'config', 'schema.sql');
      const sql = fs.readFileSync(schemaPath, 'utf8');
      await client.query(sql);
      console.log('Schéma importé.');
    }

    // Générer les hash bcryptjs
    const saltRounds = 10;
    const adminHash = bcryptjs.hashSync('test', bcryptjs.genSaltSync(saltRounds));
    const userHash = bcryptjs.hashSync('test', bcryptjs.genSaltSync(saltRounds));

    console.log('Hash générés avec succès');

    // Mettre à jour ou insérer les utilisateurs de test
    await client.query(
      `INSERT INTO utilisateurs (email, password_hash, nom, role) 
       VALUES ('admin@fleet.local', $1, 'Administrateur', 'admin')
       ON CONFLICT (email) DO UPDATE SET password_hash = $1`,
      [adminHash]
    );
    console.log('Compte admin configuré');

    await client.query(
      `INSERT INTO utilisateurs (email, password_hash, nom, role) 
       VALUES ('user@fleet.local', $1, 'Utilisateur Test', 'user')
       ON CONFLICT (email) DO UPDATE SET password_hash = $1`,
      [userHash]
    );
    console.log('Compte utilisateur configuré');

    // Vérifier les comptes
    const result = await client.query('SELECT email, role FROM utilisateurs');
    console.log('\nComptes utilisateurs actifs:');
    result.rows.forEach(row => {
      console.log(`   - ${row.email} (${row.role})`);
    });

    console.log('\nBase de données initialisée avec succès!');
    console.log('\nIdentifiants de test:');
    console.log('   Email: admin@fleet.local');
    console.log('   Mot de passe: test');
    console.log('   Rôle: admin\n');

    // Créer des véhicules d'exemple pour Abidjan, Yamoussoukro et Bouaké
    const resVeh = await client.query('SELECT count(*) FROM vehicules');
    if (parseInt(resVeh.rows[0].count, 10) === 0) {
      console.log('Ajout de véhicules de démonstration (CI) ...');
      await client.query(`
        INSERT INTO vehicules (nom, immatriculation, type, marque, modele, proprietaire_id, statut)
        VALUES
          ('Pick-up Abidjan 1', 'CI-001-AA', 'Pick-up', 'Toyota', 'Hilux', 1, 'actif'),
          ('Berline Abidjan 2', 'CI-002-BB', 'Berline', 'Peugeot', '208', 1, 'actif'),
          ('Camion Abidjan 3', 'CI-003-CC', 'Camion', 'Mercedes', 'Actros', 1, 'actif'),
          ('Moto Abidjan 4', 'CI-004-DD', 'Moto', 'Honda', 'CBR500R', 1, 'actif'),
          ('Pick-up Yamoussoukro 1', 'CI-005-EE', 'Pick-up', 'Nissan', 'Navara', 1, 'actif'),
          ('Berline Yamoussoukro 2', 'CI-006-FF', 'Berline', 'Renault', 'Clio', 1, 'actif'),
          ('Camion Yamoussoukro 3', 'CI-007-GG', 'Camion', 'Volvo', 'FH', 1, 'actif'),
          ('Pick-up Bouaké 1', 'CI-008-HH', 'Pick-up', 'Mitsubishi', 'L200', 1, 'actif'),
          ('Berline Bouaké 2', 'CI-009-II', 'Berline', 'Toyota', 'Corolla', 1, 'actif'),
          ('Camion Bouaké 3', 'CI-010-JJ', 'Camion', 'Isuzu', 'F-Series', 1, 'actif')
      `);
      // positions initiales correspondant aux trois villes
      await client.query(`
        INSERT INTO positions (vehicule_id, geom, vitesse, direction, date_gps) VALUES
          (1, ST_SetSRID(ST_MakePoint(-4.0244, 5.3453), 4326), 50, 'N', NOW()),
          (2, ST_SetSRID(ST_MakePoint(-4.0230, 5.3440), 4326), 60, 'E', NOW()),
          (3, ST_SetSRID(ST_MakePoint(-4.0300, 5.3460), 4326), 40, 'S', NOW()),
          (4, ST_SetSRID(ST_MakePoint(-4.0225, 5.3470), 4326), 55, 'W', NOW()),
          (5, ST_SetSRID(ST_MakePoint(-5.2761, 6.8206), 4326), 45, 'N', NOW()),
          (6, ST_SetSRID(ST_MakePoint(-5.2800, 6.8210), 4326), 50, 'E', NOW()),
          (7, ST_SetSRID(ST_MakePoint(-5.2740, 6.8190), 4326), 35, 'S', NOW()),
          (8, ST_SetSRID(ST_MakePoint(-5.0280, 7.6939), 4326), 70, 'N', NOW()),
          (9, ST_SetSRID(ST_MakePoint(-5.0300, 7.6920), 4326), 65, 'E', NOW()),
          (10, ST_SetSRID(ST_MakePoint(-5.0260, 7.6950), 4326), 80, 'S', NOW());
      `);
      console.log('Véhicules et positions d\'exemple ajoutés.');
    }

  } catch (error) {
    console.error(' Erreur lors de l\'initialisation:', error.message);
    process.exit(1);
  } finally {
    await client.release();
    await pool.end();
    process.exit(0);
  }
}

setupDatabase();
