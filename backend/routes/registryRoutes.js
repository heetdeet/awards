// routes/registryRoutes.js
const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { getRegistry } = require('../controllers/registryController');

router.get('/', authMiddleware, getRegistry);

module.exports = router;