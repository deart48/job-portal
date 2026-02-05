const { pool } = require('../config/database');

class User {
  static async getAll({ page = 1, limit = 10, role, status, search }) {
    const offset = (page - 1) * limit;
    let whereClause = '1=1';
    const params = [];

    if (role) {
      whereClause += ' AND role = ?';
      params.push(role);
    }

    if (status) {
      whereClause += ' AND status = ?';
      params.push(status);
    }

    if (search) {
      whereClause += ' AND (username LIKE ? OR email LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    const [countResult] = await pool.query(
      `SELECT COUNT(*) as total FROM User WHERE ${whereClause}`,
      params
    );

    const [rows] = await pool.query(
      `SELECT user_id, username, email, role, created_at, status 
       FROM User 
       WHERE ${whereClause}
       ORDER BY created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    return {
      data: rows,
      pagination: {
        page,
        limit,
        total: countResult[0].total,
        pages: Math.ceil(countResult[0].total / limit)
      }
    };
  }

  static async getById(id) {
    const [rows] = await pool.query(
      `SELECT user_id, username, email, role, created_at, status 
       FROM User WHERE user_id = ?`,
      [id]
    );
    return rows[0];
  }

  static async getByEmail(email) {
    const [rows] = await pool.query(
      `SELECT * FROM User WHERE email = ?`,
      [email]
    );
    return rows[0];
  }

  static async create(data) {
    const { username, email, password_hash, role = 'employee', status = 'active' } = data;

    const [result] = await pool.query(
      `INSERT INTO User (username, email, password_hash, role, status)
       VALUES (?, ?, ?, ?, ?)`,
      [username, email, password_hash, role, status]
    );

    return this.getById(result.insertId);
  }

  static async update(id, data) {
    const allowedFields = ['username', 'email', 'role', 'status', 'password_hash'];
    const fields = [];
    const values = [];

    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined && allowedFields.includes(key)) {
        fields.push(`${key} = ?`);
        values.push(value);
      }
    });

    if (fields.length === 0) return this.getById(id);

    values.push(id);
    await pool.query(`UPDATE User SET ${fields.join(', ')} WHERE user_id = ?`, values);

    return this.getById(id);
  }

  static async delete(id) {
    const [result] = await pool.query("UPDATE User SET status = 'inactive' WHERE user_id = ?", [id]);
    return result.affectedRows > 0;
  }
}

module.exports = User;