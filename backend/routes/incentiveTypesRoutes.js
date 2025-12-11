// backend/routes/incentiveTypesRoutes.js
const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const authMiddleware = require('../middleware/authMiddleware');

// GET /api/incentive-types — получение списка типов поощрений
router.get('/', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        it.id,
        it.name,
        ic.name AS category_name
      FROM incentive_types it
      JOIN incentive_categories ic ON it.category_id = ic.id
      ORDER BY ic.name, it.name
    `);
    res.json(result.rows);
  } catch (err) {
    console.error('❌ Ошибка получения типов поощрений:', err);
    res.status(500).json({ error: 'Не удалось загрузить типы поощрений' });
  }
});

module.exports = router;