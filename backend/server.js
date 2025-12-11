// server.js
const express = require('express');
const cors = require('cors');
const pool = require('./config/db');
const path = require('path');
const authMiddleware = require('./middleware/authMiddleware');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

const authRoutes = require('./routes/authRoutes');
app.use('/api/auth', authRoutes);

const awardRoutes = require('./routes/awardRoutes');
app.use('/api/awards', awardRoutes);

const incentiveRoutes = require('./routes/incentiveRoutes');
app.use('/api/incentives', incentiveRoutes);

const searchRoutes = require('./routes/searchRoutes');
const reportRoutes = require('./routes/reportRoutes');

app.use('/api/awards', authMiddleware, searchRoutes);      // → GET /api/awards?search=Иванов
app.use('/api/reports', authMiddleware, reportRoutes);     // → GET /api/reports/awards-by-department

const exportRoutes = require('./routes/exportRoutes');
app.use('/api/export', authMiddleware, exportRoutes);

const employeesRoutes = require('./routes/employeesRoutes');
const incentiveTypesRoutes = require('./routes/incentiveTypesRoutes'); // ← новая строка
const awardTypesRoutes = require('./routes/awardTypesRoutes');

const departmentsRoutes = require('./routes/departmentsRoutes');
app.use('/api/departments', authMiddleware, departmentsRoutes);

const registryRoutes = require('./routes/registryRoutes');
app.use('/api/registry', registryRoutes);

app.use('/api/employees', authMiddleware, employeesRoutes);
app.use('/api/award-types', authMiddleware, awardTypesRoutes);
app.use('/api/incentive-types', authMiddleware, incentiveTypesRoutes); // ← новая строка

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Простой маршрут для проверки
app.get('/', (req, res) => {
  res.json({ message: '✅ Сервер запущен. Система ведения реестра наград — готова к работе.' });
});


// Проверка подключения к БД
app.get('/db-test', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW() AS now;');
    res.json({ db: '✅ PostgreSQL работает', time: result.rows[0].now });
  } catch (err) {
    res.status(500).json({ db: '❌ Ошибка подключения к БД', error: err.message });
  }
});

// Запуск сервера
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Сервер запущен на http://localhost:${PORT}`);
});