// backend/controllers/departmentsController.js
const pool = require('../config/db');

// GET /api/departments — список всех отделов
exports.getDepartments = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT id, name, code 
      FROM departments 
      ORDER BY name
    `);
    res.json(result.rows);
  } catch (err) {
    console.error('❌ Ошибка получения списка отделов:', err);
    res.status(500).json({ error: 'Не удалось загрузить список отделов' });
  }
};