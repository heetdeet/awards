// controllers/awardController.js
const pool = require('../config/db');
const path = require('path');
const fs = require('fs'); // ← обычный fs, не .promises для синхронных методов
const { mkdir } = require('fs').promises; // ← async/await версия mkdir

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');

// Создаём папку uploads при запуске (асинхронно, но один раз)
(async () => {
  try {
    await mkdir(UPLOAD_DIR, { recursive: true });
  } catch (err) {
    if (err.code !== 'EEXIST') {
      console.error('❌ Не удалось создать папку uploads:', err);
    }
  }
})();

exports.registerAward = async (req, res) => {
  const {
    employee_id,
    award_type_id,
    award_date,
    basis,
    description = '',
    status = 'active'
  } = req.body;

    // В начале registerAward()
    if (!req.user || !req.user.id) {
    return res.status(401).json({ error: 'Пользователь не авторизован (req.user отсутствует)' });
    }

    const created_by = req.user.id; // теперь безопасно

  // 🔹 Валидация обязательных полей
  if (!employee_id || !award_type_id || !award_date || !basis) {
    return res.status(400).json({
      error: '❌ Обязательные поля отсутствуют',
      required: ['employee_id', 'award_type_id', 'award_date', 'basis']
    });
  }

  // 🔹 Проверка: дата награды ≤ сегодня (согласно ТЗ: "не раньше текущей даты" — скорее всего, опечатка, имелось в виду **не позже текущей**)
  const awardDate = new Date(award_date);
  const today = new Date();
  today.setHours(0, 0, 0, 0); // обнуляем время
  if (awardDate > today) {
    return res.status(400).json({
      error: '❌ Дата награды не может быть позже текущей даты'
    });
  }

  // 🔹 Проверка: прикреплён ли PDF?
  if (!req.file) {
    return res.status(400).json({
      error: '❌ Требуется прикрепить скан документа в формате PDF'
    });
  }

  // 🔹 Проверка формата файла
  if (req.file.mimetype !== 'application/pdf') {
    return res.status(400).json({
      error: '❌ Разрешены только файлы в формате PDF'
    });
  }

  // 🔹 Проверка существования связанных сущностей (защита от "битых" ссылок)
  try {
    // 1. Существует ли сотрудник?
    const empRes = await pool.query(
      'SELECT id FROM employees WHERE id = $1',
      [employee_id]
    );
    if (empRes.rows.length === 0) {
      return res.status(404).json({ error: '❌ Сотрудник с таким ID не найден' });
    }

    // 2. Существует ли тип награды?
    const typeRes = await pool.query(
      'SELECT id FROM award_types WHERE id = $1',
      [award_type_id]
    );
    if (typeRes.rows.length === 0) {
      return res.status(404).json({ error: '❌ Тип награды с таким ID не найден' });
    }

    // 3. Существует ли пользователь-автор? (должен — он авторизован, но проверим на всякий)
    const userRes = await pool.query(
      'SELECT id FROM users WHERE id = $1',
      [created_by]
    );
    if (userRes.rows.length === 0) {
      return res.status(403).json({ error: '❌ Автор записи не найден в системе' });
    }

  } catch (err) {
    console.error('Ошибка валидации связей:', err);
    return res.status(500).json({ error: '❌ Ошибка проверки данных' });
  }

  // 🔹 Сохраняем путь к файлу относительно сервера
  const document_path = `/uploads/${req.file.filename}`;

  try {
    // 🔹 Вставка в БД
    const result = await pool.query(
      `INSERT INTO awards 
        (employee_id, award_type_id, award_date, basis, description, document_path, status, created_by, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())
       RETURNING *`,
      [
        employee_id,
        award_type_id,
        award_date,
        basis,
        description,
        document_path,
        status,
        created_by
      ]
    );

    const award = result.rows[0];

    // ✅ Успешный ответ
    res.status(201).json({
      message: '✅ Награда успешно зарегистрирована',
      award: {
        id: award.id,
        employee_id: award.employee_id,
        award_type_id: award.award_type_id,
        award_date: award.award_date,
        basis: award.basis,
        document_path: award.document_path,
        status: award.status,
        created_at: award.created_at
      }
    });

  } catch (err) {
    console.error('❌ Ошибка при регистрации награды:', err);
    res.status(500).json({ error: '❌ Не удалось сохранить награду в базу' });
  }
};

exports.getAwards = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT a.*, 
             e.last_name || ' ' || e.first_name || ' ' || COALESCE(e.middle_name, '') AS employee_name,
             at.name AS award_type_name
      FROM awards a
      JOIN employees e ON a.employee_id = e.id
      JOIN award_types at ON a.award_type_id = at.id
      ORDER BY a.award_date DESC
    `);
    res.json(result.rows);
  } catch (err) {
    console.error('Ошибка загрузки наград:', err);
    res.status(500).json({ error: 'Не удалось загрузить награды' });
  }
};

exports.updateAward = async (req, res) => {
  const { id } = req.params;
  const { employee_id, award_type_id, award_date, basis, description, status } = req.body;
  let document_path = req.body.document_path; // старый путь, если файл не загружен

  if (req.file) {
    if (req.file.mimetype !== 'application/pdf') {
      return res.status(400).json({ error: '❌ Только PDF' });
    }
    document_path = `/uploads/${req.file.filename}`;
  }

  try {
    const result = await pool.query(`
      UPDATE awards SET
        employee_id = $1, award_type_id = $2, award_date = $3, basis = $4, description = $5, 
        document_path = $6, status = $7
      WHERE id = $8 RETURNING *
    `, [employee_id, award_type_id, award_date, basis, description, document_path, status, id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Награда не найдена' });
    }

    res.json({
      message: '✅ Награда обновлена',
      award: result.rows[0]
    });
  } catch (err) {
    console.error('Ошибка обновления:', err);
    res.status(500).json({ error: 'Не удалось обновить' });
  }
};

exports.deleteAward = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('DELETE FROM awards WHERE id = $1 RETURNING document_path', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Награда не найдена' });
    }

    // Удаляем файл, если существует
    const filePath = path.join(__dirname, '..', result.rows[0].document_path);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    res.json({ message: '✅ Награда удалена' });
  } catch (err) {
    console.error('Ошибка удаления:', err);
    res.status(500).json({ error: 'Не удалось удалить' });
  }
};

// Справочник типов наград
exports.getAwardTypes = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT at.id, at.name, ac.name AS category_name
      FROM award_types at
      JOIN award_categories ac ON at.category_id = ac.id
      ORDER BY ac.name, at.name
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Не удалось загрузить типы наград' });
  }
};