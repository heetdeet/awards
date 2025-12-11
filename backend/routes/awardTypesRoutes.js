// backend/routes/awardTypesRoutes.js
const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const authMiddleware = require('../middleware/authMiddleware');

// GET /api/award-types — получение списка типов наград
router.get('/', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        at.id,
        at.name,
        ac.name AS category_name
      FROM award_types at
      JOIN award_categories ac ON at.category_id = ac.id
      ORDER BY ac.name, at.name
    `);
    res.json(result.rows);
  } catch (err) {
    console.error('❌ Ошибка получения списка типов наград:', err);
    res.status(500).json({ error: 'Не удалось загрузить список типов наград' });
  }
});

module.exports = router;