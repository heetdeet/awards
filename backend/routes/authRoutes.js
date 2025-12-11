// routes/authRoutes.js
const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const pool = require('../config/db'); // ← ЭТА СТРОКА ОБЯЗАТЕЛЬНА
const authMiddleware = require('../middleware/authMiddleware'); // ✅ подключено
router.post('/register', authController.register);
router.post('/login', authController.login);

router.get('/me', authMiddleware, async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, username, email, role_id
       FROM users WHERE id = $1`,
      [req.user.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }
    res.json(rows[0]);
  } catch (err) {
    console.error('❌ Ошибка получения профиля:', err);
    res.status(500).json({ error: 'Не удалось загрузить профиль' });
  }
});

module.exports = router;