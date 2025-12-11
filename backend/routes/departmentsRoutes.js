// backend/routes/departmentsRoutes.js
const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const departmentsController = require('../controllers/departmentsController');

router.get('/', authMiddleware, departmentsController.getDepartments);

module.exports = router;