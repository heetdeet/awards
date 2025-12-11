// routes/awardRoutes.js
const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const upload = require('../middleware/upload');
const awardController = require('../controllers/awardController');

// GET список
router.get('/', authMiddleware, awardController.getAwards);

// GET справочник типов
router.get('/types', authMiddleware, awardController.getAwardTypes);

// POST register
router.post(
  '/register',
  authMiddleware,
  upload.single('document'),
  awardController.registerAward
);

// PUT update
router.put(
  '/:id',
  authMiddleware,
  upload.single('document'), // файл опционален
  awardController.updateAward
);

// DELETE
router.delete('/:id', authMiddleware, awardController.deleteAward);

module.exports = router;