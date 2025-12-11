// controllers/reportController.js
const pool = require('../config/db');

// controllers/reportController.js

exports.getAwardsByDepartment = async (req, res) => {
  const { date_from, date_to } = req.query;

  let dateFilter = '';
  let params = [];

  if (date_from && date_to) {
    dateFilter = 'AND a.award_date BETWEEN $1 AND $2';
    params = [date_from, date_to];
  } else if (date_from) {
    dateFilter = 'AND a.award_date >= $1';
    params = [date_from];
  } else if (date_to) {
    dateFilter = 'AND a.award_date <= $1';
    params = [date_to];
  }

  const query = `
    SELECT 
      d.name AS department,
      COUNT(a.id) AS award_count,
      STRING_AGG(DISTINCT ac.name, ', ') AS categories
    FROM departments d
    LEFT JOIN employees e ON d.id = e.department_id
    LEFT JOIN awards a ON e.id = a.employee_id AND a.status = 'active' ${dateFilter}
    LEFT JOIN award_types at ON a.award_type_id = at.id
    LEFT JOIN award_categories ac ON at.category_id = ac.id
    GROUP BY d.id, d.name
    ORDER BY award_count DESC
    LIMIT 10;
  `;

  try {
    const result = await pool.query(query, params);
    res.json({
      title: 'Награды по отделам',
      period: date_from || date_to ? { from: date_from, to: date_to } : 'все время',
      data: result.rows
    });
  } catch (err) {
    res.status(500).json({ error: 'Ошибка при формировании отчёта по отделам' });
  }
};

exports.getAwardsByEmployee = async (req, res) => {
  const { date_from, date_to } = req.query;

  let dateFilter = '';
  let params = [];

  if (date_from && date_to) {
    dateFilter = 'AND a.award_date BETWEEN $1 AND $2';
    params = [date_from, date_to];
  } else if (date_from) {
    dateFilter = 'AND a.award_date >= $1';
    params = [date_from];
  } else if (date_to) {
    dateFilter = 'AND a.award_date <= $1';
    params = [date_to];
  }

  const query = `
    SELECT 
      e.last_name || ' ' || e.first_name || ' ' || COALESCE(e.middle_name, '') AS full_name,
      d.name AS department,
      COUNT(a.id) AS award_count,
      STRING_AGG(at.name, ', ') AS award_types
    FROM employees e
    JOIN departments d ON e.department_id = d.id
    JOIN awards a ON e.id = a.employee_id AND a.status = 'active' ${dateFilter}
    JOIN award_types at ON a.award_type_id = at.id
    GROUP BY e.id, e.last_name, e.first_name, e.middle_name, d.name
    ORDER BY award_count DESC
    LIMIT 10;
  `;

  try {
    const result = await pool.query(query, params);
    res.json({
      title: 'ТОП-10 сотрудников по числу наград',
      period: date_from || date_to ? { from: date_from, to: date_to } : 'все время',
      data: result.rows
    });
  } catch (err) {
    res.status(500).json({ error: 'Ошибка при анализе вклада сотрудников' });
  }
};

exports.getMonthlyAwardsTrend = async (req, res) => {
  const { year = new Date().getFullYear() } = req.query;

  const query = `
    SELECT 
      EXTRACT(MONTH FROM award_date) AS month_num,
      TO_CHAR(award_date, 'Month') AS month_name,
      COUNT(*) AS award_count
    FROM awards
    WHERE 
      EXTRACT(YEAR FROM award_date) = $1
      AND status = 'active'
    GROUP BY month_num, month_name
    ORDER BY month_num;
  `;

  try {
    const result = await pool.query(query, [year]);
    res.json({
      title: `Ежемесячная динамика наград за ${year} год`,
      data: result.rows.map(row => ({
        month: row.month_name.trim(),
        count: parseInt(row.award_count)
      }))
    });
  } catch (err) {
    res.status(500).json({ error: 'Ошибка при построении динамики наград' });
  }
};