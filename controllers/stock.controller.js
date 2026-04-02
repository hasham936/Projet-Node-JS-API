const Product = require('../models/Product');
const Movement = require('../models/Movement');

// POST /api/stock/entry — Entrée de stock
async function stockEntry(req, res, next) {
  try {
    const { productId, quantity, reason } = req.body;

    if (!productId || !quantity || quantity < 1) {
      return res.status(400).json({ error: 'Produit et quantité (>= 1) requis' });
    }

    // Trouver le produit (non supprimé)
    const product = await Product.findOne({ _id: productId, deleted: false });
    if (!product) {
      return res.status(404).json({ error: 'Produit introuvable' });
    }

    // Mettre à jour le stock
    product.quantity += quantity;
    await product.save();

    // Créer le mouvement
    const movement = await Movement.create({
      product: productId,
      type: 'entry',
      quantity,
      reason: reason || '',
      user: req.user._id
    });

    res.status(201).json({
      message: `Entrée de ${quantity} unité(s) effectuée`,
      product,
      movement
    });
  } catch (err) {
    next(err);
  }
}

// POST /api/stock/exit — Sortie de stock
async function stockExit(req, res, next) {
  try {
    const { productId, quantity, reason } = req.body;

    if (!productId || !quantity || quantity < 1) {
      return res.status(400).json({ error: 'Produit et quantité (>= 1) requis' });
    }

    // Trouver le produit
    const product = await Product.findOne({ _id: productId, deleted: false });
    if (!product) {
      return res.status(404).json({ error: 'Produit introuvable' });
    }

    // Vérifier que le stock est suffisant (interdiction de stock négatif)
    if (product.quantity < quantity) {
      return res.status(400).json({
        error: `Stock insuffisant. Stock actuel : ${product.quantity}`
      });
    }

    // Mettre à jour le stock
    product.quantity -= quantity;
    await product.save();

    // Créer le mouvement
    const movement = await Movement.create({
      product: productId,
      type: 'exit',
      quantity,
      reason: reason || '',
      user: req.user._id
    });

    res.status(201).json({
      message: `Sortie de ${quantity} unité(s) effectuée`,
      product,
      movement
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/stock/history — Historique des mouvements
async function getHistory(req, res, next) {
  try {
    const filter = {};

    // Filtrage optionnel par produit
    if (req.query.productId) {
      filter.product = req.query.productId;
    }

    // Filtrage optionnel par type
    if (req.query.type) {
      filter.type = req.query.type;
    }

    const movements = await Movement.find(filter)
      .populate('product', 'name')
      .populate('user', 'email')
      .sort({ createdAt: -1 });

    res.json(movements);
  } catch (err) {
    next(err);
  }
}

module.exports = { stockEntry, stockExit, getHistory };
