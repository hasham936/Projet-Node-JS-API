const express = require('express');
const { stockEntry, stockExit, getHistory } = require('../controllers/stock.controller');
const { authenticate, authorize } = require('../middlewares/auth');

const router = express.Router();

// Toutes les routes de stock sont protégées
router.post('/entry', authenticate, authorize('admin', 'manager'), stockEntry);
router.post('/exit', authenticate, authorize('admin', 'manager'), stockExit);
router.get('/history', authenticate, getHistory);

module.exports = router;

