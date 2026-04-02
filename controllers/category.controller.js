const Category = require('../models/Category');

// GET /api/categories
async function getAll(req, res, next) {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.json(categories);
  } catch (err) {
    next(err);
  }
}

// GET /api/categories/:id
async function getOne(req, res, next) {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ error: 'Catégorie introuvable' });
    }
    res.json(category);
  } catch (err) {
    next(err);
  }
}

// POST /api/categories
async function create(req, res, next) {
  try {
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Le nom est requis' });
    }

    const category = await Category.create({ name, description });
    res.status(201).json(category);
  } catch (err) {
    next(err);
  }
}

// PUT /api/categories/:id
async function update(req, res, next) {
  try {
    const { name, description } = req.body;

    const category = await Category.findByIdAndUpdate(
      req.params.id,
      { name, description },
      { new: true, runValidators: true }
    );

    if (!category) {
      return res.status(404).json({ error: 'Catégorie introuvable' });
    }
    res.json(category);
  } catch (err) {
    next(err);
  }
}

// DELETE /api/categories/:id
async function remove(req, res, next) {
  try {
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) {
      return res.status(404).json({ error: 'Catégorie introuvable' });
    }
    res.json({ message: 'Catégorie supprimée' });
  } catch (err) {
    next(err);
  }
}

module.exports = { getAll, getOne, create, update, remove };
