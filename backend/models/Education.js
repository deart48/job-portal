const { pool } = require('../config/database');

class Education {
  static async getByEmployeeId(employeeId) {
    const [rows] = await pool.query(
      `SELECT * FROM Education WHERE employee_id = ? ORDER BY end_date DESC`,
      [employeeId]
    );
    return rows;
  }

  static async create(data) {
    const { employee_id, university, degree, field_of_study, end_date, description } = data;

    const [result] = await pool.query(
      `INSERT INTO Education (employee_id, university, degree, field_of_study, end_date, description)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [employee_id, university, degree, field_of_study, end_date, description]
    );

    return this.getById(result.insertId);
  }

  static async getById(id) {
    const [rows] = await pool.query(
      `SELECT * FROM Education WHERE education_id = ?`,
      [id]
    );
    return rows[0];
  }

  static async update(id, data) {
    const allowedFields = ['university', 'degree', 'field_of_study', 'end_date', 'description'];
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
    await pool.query(`UPDATE Education SET ${fields.join(', ')} WHERE education_id = ?`, values);

    return this.getById(id);
  }

  static async delete(id) {
    const [result] = await pool.query('DELETE FROM Education WHERE education_id = ?', [id]);
    return result.affectedRows > 0;
  }
}

module.exports = Education;