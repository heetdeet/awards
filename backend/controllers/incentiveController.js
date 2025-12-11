// controllers/incentiveController.js
const pool = require('../config/db');
const path = require('path');

exports.registerIncentive = async (req, res) => {
  const {
    employee_id,
    incentive_type_id,
    incentive_date,
    amount = null,
    description = ''
  } = req.body;

  const created_by = req.user.id;

  // 🔹 Валидация
  if (!employee_id || !incentive_type_id || !incentive_date) {
    return res.status(400).json({
      error: '❌ Обязательные поля: employee_id, incentive_type_id, incentive_date'
    });
  }

  // 🔹 Проверка: дата ≤ сегодня
  const incDate = new Date(incentive_date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (incDate > today) {
    return res.status(400).json({ error: '❌ Дата поощрения не может быть в будущем' });
  }

  // 🔹 Проверка: файл прикреплён
  if (!req.file) {
    return res.status(400).json({ error: '❌ Требуется прикрепить PDF-документ' });
  }
  if (req.file.mimetype !== 'application/pdf') {
    return res.status(400).json({ error: '❌ Разрешены только PDF' });
  }

  const document_path = `/uploads/${req.file.filename}`;

  try {
    // 🔹 Вставка
    const result = await pool.query(
      `INSERT INTO incentives 
        (employee_id, incentive_type_id, incentive_date, amount, description, document_path, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, NOW())
       RETURNING *`,
      [employee_id, incentive_type_id, incentive_date, amount, description, document_path]
    );

    res.status(201).json({
      message: '✅ Поощрение успешно зарегистрировано',
      incentive: result.rows[0]
    });
  } catch (err) {
    console.error('❌ Ошибка регистрации поощрения:', err);
    res.status(500).json({ error: 'Не удалось сохранить поощрение' });
  }
};

exports.getIncentives = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT i.*, 
             e.last_name || ' ' || e.first_name || ' ' || COALESCE(e.middle_name, '') AS employee_name,
             it.name AS incentive_type_name
      FROM incentives i
      JOIN employees e ON i.employee_id = e.id
      JOIN incentive_types it ON i.incentive_type_id = it.id
      ORDER BY i.incentive_date DESC
    `);
    res.json(result.rows);
  } catch (err) {
    console.error('Ошибка загрузки поощрений:', err);
    res.status(500).json({ error: 'Не удалось загрузить поощрения' });
  }
};

exports.updateIncentive = async (req, res) => {
  const { id } = req.params;
  const { employee_id, incentive_type_id, incentive_date, amount, description } = req.body;
  let document_path = req.body.document_path;

  if (req.file) {
    if (req.file.mimetype !== 'application/pdf') {
      return res.status(400).json({ error: '❌ Только PDF' });
    }
    document_path = `/uploads/${req.file.filename}`;
  }

  try {
    const result = await pool.query(`
      UPDATE incentives SET
        employee_id = $1, incentive_type_id = $2, incentive_date = $3, amount = $4, description = $5, 
        document_path = $6
      WHERE id = $7 RETURNING *
    `, [employee_id, incentive_type_id, incentive_date, amount, description, document_path, id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Поощрение не найдено' });
    }

    res.json({
      message: '✅ Поощрение обновлено',
      incentive: result.rows[0]
    });
  } catch (err) {
    console.error('Ошибка обновления:', err);
    res.status(500).json({ error: 'Не удалось обновить' });
  }
};

exports.deleteIncentive = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('DELETE FROM incentives WHERE id = $1 RETURNING document_path', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Поощрение не найдено' });
    }

    const filePath = path.join(__dirname, '..', result.rows[0].document_path);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    res.json({ message: '✅ Поощрение удалено' });
  } catch (err) {
    console.error('Ошибка удаления:', err);
    res.status(500).json({ error: 'Не удалось удалить' });
  }
};

exports.getIncentiveTypes = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT it.id, it.name, ic.name AS category_name
      FROM incentive_types it
      JOIN incentive_categories ic ON it.category_id = ic.id
      ORDER BY ic.name, it.name
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Не удалось загрузить типы поощрений' });
  }
};