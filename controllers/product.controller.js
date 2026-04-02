const Product = require('../models/Product');

// GET /api/products
async function getAll(req, res, next) {
  try {
    // Ne pas afficher les produits supprimés logiquement
    const products = await Product.find({ deleted: false })
      .populate('category', 'name')
      .sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    next(err);
  }
}

// GET /api/products/:id
async function getOne(req, res, next) {
  try {
    const product = await Product.findOne({ _id: req.params.id, deleted: false })
      .populate('category', 'name');

    if (!product) {
      return res.status(404).json({ error: 'Produit introuvable' });
    }
    res.json(product);
  } catch (err) {
    next(err);
  }
}

// POST /api/products
async function create(req, res, next) {
  try {
    const { name, description, price, quantity, category } = req.body;

    if (!name || price === undefined || !category) {
      return res.status(400).json({ error: 'Nom, prix et catégorie sont requis' });
    }

    const product = await Product.create({
      name,
      description,
      price,
      quantity: quantity || 0,
      category
    });

    res.status(201).json(product);
  } catch (err) {
    next(err);
  }
}

// PUT /api/products/:id
async function update(req, res, next) {
  try {
    const { name, description, price, category } = req.body;

    const product = await Product.findOneAndUpdate(
      { _id: req.params.id, deleted: false },
      { name, description, price, category },
      { new: true, runValidators: true }
    );

    if (!product) {
      return res.status(404).json({ error: 'Produit introuvable' });
    }
    res.json(product);
  } catch (err) {
    next(err);
  }
}

// DELETE /api/products/:id (suppression logique)
async function remove(req, res, next) {
  try {
    const product = await Product.findOneAndUpdate(
      { _id: req.params.id, deleted: false },
      { deleted: true },
      { new: true }
    );

    if (!product) {
      return res.status(404).json({ error: 'Produit introuvable' });
    }
    res.json({ message: 'Produit supprimé (logiquement)' });
  } catch (err) {
    next(err);
  }
}

module.exports = { getAll, getOne, create, update, remove };
