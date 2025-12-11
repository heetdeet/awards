// backend/controllers/employeesController.js
const pool = require('../config/db');

// GET /api/employees — список сотрудников
exports.getEmployees = async (req, res) => {
  try {
    const { search, department_id } = req.query;
    let query = `
      SELECT 
        e.id,
        e.last_name,
        e.first_name,
        e.middle_name,
        e.position,
        e.hire_date,
        e.created_at,
        d.name AS department_name
      FROM employees e
      LEFT JOIN departments d ON e.department_id = d.id
      WHERE 1 = 1
    `;
    const params = [];

    // Фильтр по ФИО
    if (search) {
      query += ` AND (
        LOWER(e.last_name) LIKE LOWER($${params.length + 1}) OR
        LOWER(e.first_name) LIKE LOWER($${params.length + 1}) OR
        LOWER(e.middle_name) LIKE LOWER($${params.length + 1})
      )`;
      params.push(`%${search}%`);
    }

    // Фильтр по отделу
    if (department_id) {
      query += ` AND e.department_id = $${params.length + 1}`;
      params.push(department_id);
    }

    query += ` ORDER BY e.last_name, e.first_name`;

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error('❌ Ошибка получения списка сотрудников:', err);
    res.status(500).json({ error: 'Не удалось загрузить список сотрудников' });
  }
};

// GET /api/employees/:id — сотрудник по ID
exports.getEmployeeById = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query(
      `SELECT 
        e.id,
        e.last_name,
        e.first_name,
        e.middle_name,
        e.position,
        e.hire_date,
        e.department_id,
        d.name AS department_name,
        e.created_at,
        e.updated_at
       FROM employees e
       LEFT JOIN departments d ON e.department_id = d.id
       WHERE e.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Сотрудник не найден' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error('❌ Ошибка получения сотрудника:', err);
    res.status(500).json({ error: 'Не удалось загрузить сотрудника' });
  }
};

// POST /api/employees — добавить сотрудника
exports.createEmployee = async (req, res) => {
  const {
    last_name,
    first_name,
    middle_name = null,
    department_id,
    position = null,
    hire_date
  } = req.body;

  // Валидация обязательных полей
  if (!last_name || !first_name || !hire_date) {
    return res.status(400).json({
      error: 'Обязательные поля: last_name, first_name, hire_date'
    });
  }

  try {
    const result = await pool.query(
      `INSERT INTO employees 
        (last_name, first_name, middle_name, department_id, position, hire_date)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [last_name, first_name, middle_name, department_id, position, hire_date]
    );

    res.status(201).json({
      message: '✅ Сотрудник успешно добавлен',
      employee: result.rows[0]
    });
  } catch (err) {
    console.error('❌ Ошибка создания сотрудника:', err);
    if (err.code === '23503') {
      return res.status(400).json({ error: 'Указан несуществующий department_id' });
    }
    res.status(500).json({ error: 'Не удалось добавить сотрудника' });
  }
};

// PUT /api/employees/:id — редактировать сотрудника
exports.updateEmployee = async (req, res) => {
  const { id } = req.params;
  const {
    last_name,
    first_name,
    middle_name,
    department_id,
    position,
    hire_date
  } = req.body;

  try {
    // Проверим, существует ли сотрудник
    const check = await pool.query(
      'SELECT id FROM employees WHERE id = $1',
      [id]
    );
    if (check.rows.length === 0) {
      return res.status(404).json({ error: 'Сотрудник не найден' });
    }

    // Собираем динамический UPDATE
    const fields = [];
    const values = [];
    let idx = 1;

    if (last_name !== undefined) { fields.push(`last_name = $${idx++}`); values.push(last_name); }
    if (first_name !== undefined) { fields.push(`first_name = $${idx++}`); values.push(first_name); }
    if (middle_name !== undefined) { fields.push(`middle_name = $${idx++}`); values.push(middle_name); }
    if (department_id !== undefined) { fields.push(`department_id = $${idx++}`); values.push(department_id); }
    if (position !== undefined) { fields.push(`position = $${idx++}`); values.push(position); }
    if (hire_date !== undefined) { fields.push(`hire_date = $${idx++}`); values.push(hire_date); }

    if (fields.length === 0) {
      return res.status(400).json({ error: 'Нет полей для обновления' });
    }

    values.push(id); // WHERE id = $N

    const query = `
      UPDATE employees 
      SET ${fields.join(', ')}, updated_at = NOW()
      WHERE id = $${idx}
      RETURNING *`;

    const result = await pool.query(query, values);

    res.json({
      message: '✅ Сотрудник успешно обновлён',
      employee: result.rows[0]
    });
  } catch (err) {
    console.error('❌ Ошибка обновления сотрудника:', err);
    if (err.code === '23503') {
      return res.status(400).json({ error: 'Указан несуществующий department_id' });
    }
    res.status(500).json({ error: 'Не удалось обновить сотрудника' });
  }
};

// DELETE /api/employees/:id — удалить сотрудника
exports.deleteEmployee = async (req, res) => {
  const { id } = req.params;

  try {
    // Проверим, есть ли награды/поощрения у сотрудника
    const awardsCheck = await pool.query(
      'SELECT id FROM awards WHERE employee_id = $1 LIMIT 1',
      [id]
    );
    if (awardsCheck.rows.length > 0) {
      return res.status(400).json({
        error: 'Нельзя удалить сотрудника: у него есть награды или поощрения'
      });
    }

    const result = await pool.query(
      'DELETE FROM employees WHERE id = $1 RETURNING id',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Сотрудник не найден' });
    }

    res.json({ message: '✅ Сотрудник удалён', id });
  } catch (err) {
    console.error('❌ Ошибка удаления сотрудника:', err);
    res.status(500).json({ error: 'Не удалось удалить сотрудника' });
  }
};