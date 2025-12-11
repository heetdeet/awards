// routes/reportRoutes.js
const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');

router.get('/awards-by-department', reportController.getAwardsByDepartment);
router.get('/awards-by-employee', reportController.getAwardsByEmployee);
router.get('/monthly-trend', reportController.getMonthlyAwardsTrend);

module.exports = router;