// routes/incentiveRoutes.js
const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const upload = require('../middleware/upload');
const incentiveController = require('../controllers/incentiveController');

// GET список
router.get('/', authMiddleware, incentiveController.getIncentives);

// GET справочник типов
router.get('/types', authMiddleware, incentiveController.getIncentiveTypes);

// POST register
router.post(
  '/register',
  authMiddleware,
  upload.single('document'),
  incentiveController.registerIncentive
);

// PUT update
router.put(
  '/:id',
  authMiddleware,
  upload.single('document'), // опционально
  incentiveController.updateIncentive
);

// DELETE
router.delete('/:id', authMiddleware, incentiveController.deleteIncentive);

module.exports = router;