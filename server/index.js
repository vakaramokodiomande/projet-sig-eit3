const express = require('express');
const cors = require('cors');
const path = require('path');

// charger les variables d'environnement depuis la racine du projet
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

// Routes
const routesAuthentication = require('./routes/routesAuthentication');
const routesVehicules = require('./routes/routesVehicules');

const application = express();

// Middlewares
application.use(cors());
application.use(express.json());

// Routes API
application.use('/api/auth', routesAuthentication);
application.use('/api/vehicules', routesVehicules);

// Route de santé
application.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'API en ligne' });
});

// Gestion des erreurs 404
application.use((req, res) => {
    res.status(404).json({ message: 'Endpoint non trouvé' });
});

// Port d'écoute
const PORT = process.env.PORT || 5000;
application.listen(PORT, () => {
    console.log(`✓ Serveur de suivi de flotte lancé sur le port ${PORT}`);
});