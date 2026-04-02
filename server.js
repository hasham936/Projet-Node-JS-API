const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const connectDB = require('./config/db');

// Import des routes
const authRoutes = require('./routes/auth.routes');
const categoryRoutes = require('./routes/category.routes');
const productRoutes = require('./routes/product.routes');
const stockRoutes = require('./routes/stock.routes');

const app = express();

// --- Sécurité : headers HTTP ---
app.use(helmet());

// --- Rate limiting : protection anti-spam ---
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requêtes max par IP
  message: { error: 'Trop de requêtes, réessayez plus tard' }
});
app.use(limiter);

// --- Middleware parsing ---
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// --- Routes API ---
app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);
app.use('/api/stock', stockRoutes);

// --- Route racine ---
app.get('/', (req, res) => {
  res.json({ message: 'Bienvenue sur StockMyProducts API' });
});

// --- 404 API ---
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Route API inconnue' });
});

// --- Gestion d'erreurs centralisée ---
app.use((err, _req, res, _next) => {
  console.error(err);

  // Erreurs de validation Mongoose
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(e => e.message);
    return res.status(400).json({ error: 'Validation échouée', details: messages });
  }

  // Erreur de cast Mongoose (mauvais ObjectId)
  if (err.name === 'CastError') {
    return res.status(400).json({ error: 'ID invalide' });
  }

  // Erreur de clé dupliquée MongoDB
  if (err.code === 11000) {
    return res.status(409).json({ error: 'Donnée déjà existante (doublon)' });
  }

  res.status(500).json({ error: 'Erreur serveur' });
});

// --- Connexion DB + démarrage serveur ---
const PORT = process.env.PORT || 3000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Serveur StockMyProducts lancé sur http://localhost:${PORT}`);
  });
});
