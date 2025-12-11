// backend/controllers/registryController.js
const pool = require('../config/db');

exports.getRegistry = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        'Награда' AS record_type,
        a.id,
        a.award_date AS date,
        a.basis,
        a.document_path,
        a.status,
        NULL::decimal AS amount,
        e.last_name || ' ' || e.first_name || ' ' || COALESCE(e.middle_name,'') AS employee_name,
        at.name AS type_name,
        ac.name AS category_name,
        d.name AS department_name
      FROM awards a
      JOIN employees e ON a.employee_id = e.id
      JOIN award_types at ON a.award_type_id = at.id
      JOIN award_categories ac ON at.category_id = ac.id
      JOIN departments d ON e.department_id = d.id

      UNION ALL

      SELECT 
        'Поощрение' AS record_type,
        i.id,
        i.incentive_date AS date,
        i.description AS basis,
        i.document_path,
        'active' AS status,
        i.amount,
        e.last_name || ' ' || e.first_name || ' ' || COALESCE(e.middle_name,'') AS employee_name,
        it.name AS type_name,
        ic.name AS category_name,
        d.name AS department_name
      FROM incentives i
      JOIN employees e ON i.employee_id = e.id
      JOIN incentive_types it ON i.incentive_type_id = it.id
      JOIN incentive_categories ic ON it.category_id = ic.id
      JOIN departments d ON e.department_id = d.id

      ORDER BY date DESC
    `);

    res.json(result.rows);
  } catch (err) {
    console.error('Ошибка загрузки реестра:', err);
    res.status(500).json({ error: 'Не удалось загрузить реестр' });
  }
};