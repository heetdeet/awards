// models/User.js
const pool = require('../config/db');

class User {
  // Найти пользователя по username
  static async findByUsername(username) {
    const res = await pool.query(
      'SELECT * FROM users WHERE username = $1',
      [username]
    );
    return res.rows[0] || null;
  }

  // Создать пользователя (регистрация)
  static async create({ username, password_hash, email, role_id, department_id }) {
    const res = await pool.query(
      `INSERT INTO users (username, password_hash, email, role_id, department_id)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [username, password_hash, email, role_id, department_id]
    );
    return res.rows[0];
  }
}

module.exports = User;