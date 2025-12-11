// backend/routes/employeesRoutes.js
const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const employeesController = require('../controllers/employeesController');

// Все маршруты защищены
router.get('/', authMiddleware, employeesController.getEmployees);
router.get('/:id', authMiddleware, employeesController.getEmployeeById);
router.post('/', authMiddleware, employeesController.createEmployee);
router.put('/:id', authMiddleware, employeesController.updateEmployee);
router.delete('/:id', authMiddleware, employeesController.deleteEmployee);

module.exports = router;