// controllers/searchController.js
const pool = require('../config/db');

exports.searchAwards = async (req, res) => {
  const { 
    search, 
    department_id, 
    date_from, 
    date_to, 
    status = 'active',
    page = 1,
    limit = 20
  } = req.query;

  // Базовый запрос с JOIN'ами для получения связанных данных
  let query = `
    SELECT 
      a.id,
      a.award_date,
      a.basis,
      a.status,
      a.document_path,
      a.created_at,
      e.last_name,
      e.first_name,
      e.middle_name,
      e.position,
      d.name AS department_name,
      at.name AS award_type_name,
      ac.name AS award_category_name,
      u.username AS created_by_username
    FROM awards a
    JOIN employees e ON a.employee_id = e.id
    JOIN departments d ON e.department_id = d.id
    JOIN award_types at ON a.award_type_id = at.id
    JOIN award_categories ac ON at.category_id = ac.id
    JOIN users u ON a.created_by = u.id
    WHERE a.status = $1
  `;

  const params = [status];
  let paramIndex = 2;

  // 🔹 Фильтр по ФИО/поиску
  if (search) {
    query += ` AND (
      LOWER(e.last_name) LIKE LOWER($${paramIndex}) OR
      LOWER(e.first_name) LIKE LOWER($${paramIndex}) OR
      LOWER(e.middle_name) LIKE LOWER($${paramIndex}) OR
      LOWER(at.name) LIKE LOWER($${paramIndex})
    )`;
    params.push(`%${search}%`);
    paramIndex++;
  }

  // 🔹 Фильтр по отделу
  if (department_id) {
    query += ` AND d.id = $${paramIndex}`;
    params.push(department_id);
    paramIndex++;
  }

  // 🔹 Фильтр по дате
  if (date_from) {
    query += ` AND a.award_date >= $${paramIndex}`;
    params.push(date_from);
    paramIndex++;
  }
  if (date_to) {
    query += ` AND a.award_date <= $${paramIndex}`;
    params.push(date_to);
    paramIndex++;
  }

  // Сортировка и пагинация
  query += ` ORDER BY a.award_date DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
  params.push(parseInt(limit), (parseInt(page) - 1) * parseInt(limit));

  try {
    const result = await pool.query(query, params);
    res.json({
      success: true,
      count: result.rowCount,
      page: parseInt(page),
      limit: parseInt(limit),
      data: result.rows
    });
  } catch (err) {
    console.error('❌ Ошибка поиска:', err);
    res.status(500).json({ error: 'Ошибка при поиске наград' });
  }
};