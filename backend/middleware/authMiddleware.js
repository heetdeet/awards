// middleware/authMiddleware.js
const jwt = require('jsonwebtoken');
require('dotenv').config();

module.exports = (req, res, next) => {
  const authHeader = req.headers.authorization;

  // Для отладки — в продакшене убрать или оставить только в dev-режиме
  console.log('🔍 Получен заголовок Authorization:', authHeader);

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Токен не предоставлен' });
  }

  const token = authHeader.split(' ')[1]; // "Bearer abc" → "abc"

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // req.user.id, req.user.username и т.д. доступны в контроллере
    next();
  } catch (err) {
    console.error('❌ Ошибка верификации JWT:', err.message);
    return res.status(401).json({ error: 'Неверный или просроченный токен' });
  }
};