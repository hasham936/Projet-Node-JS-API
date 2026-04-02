const express = require('express');
const { getAll, getOne, create, update, remove } = require('../controllers/category.controller');
const { authenticate, authorize } = require('../middlewares/auth');

const router = express.Router();

// Routes publiques
router.get('/', getAll);
router.get('/:id', getOne);

// Routes protégées (admin et manager uniquement)
router.post('/', authenticate, authorize('admin', 'manager'), create);
router.put('/:id', authenticate, authorize('admin', 'manager'), update);
router.delete('/:id', authenticate, authorize('admin'), remove);

module.exports = router;
