const { pool } = require('../config/database');

class Skill {

  static async getAll({ page = 1, limit = 10, search, category }) {
    const offset = (page - 1) * limit;
    let whereClause = '1=1';
    const params = [];

    if (search) {
      whereClause += ' AND s.skill_name LIKE ?';
      params.push(`%${search}%`);
    }

    if (category) {
      whereClause += ' AND s.category = ?';
      params.push(category);
    }

    const [countResult] = await pool.query(
      `SELECT COUNT(*) as total FROM Skills s WHERE ${whereClause}`,
      params
    );

    const [rows] = await pool.query(
      `SELECT s.*, 
        (SELECT COUNT(*) FROM VacancySkill vs WHERE vs.skill_id = s.skill_id) as vacancies_count,
        (SELECT COUNT(*) FROM EmployeeSkills es WHERE es.skill_id = s.skill_id) as employees_count
       FROM Skills s
       WHERE ${whereClause}
       ORDER BY s.skill_name ASC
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
      `SELECT s.*, 
        (SELECT COUNT(*) FROM VacancySkill WHERE skill_id = s.skill_id) as vacancies_count,
        (SELECT COUNT(*) FROM EmployeeSkills WHERE skill_id = s.skill_id) as employees_count
       FROM Skills s WHERE s.skill_id = ?`,
      [id]
    );
    return rows[0];
  }


  static async create(data) {
    const { skill_name, category } = data;
    const [result] = await pool.query(
      `INSERT INTO Skills (skill_name, category)
       VALUES (?, ?)`,
      [skill_name, category]
    );
    return this.getById(result.insertId);
  }


  static async update(id, data) {
    const fields = [];
    const values = [];

    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined && ['skill_name', 'category'].includes(key)) {
        fields.push(`${key} = ?`);
        values.push(value);
      }
    });

    if (fields.length === 0) return this.getById(id);

    values.push(id);
    await pool.query(
      `UPDATE Skills SET ${fields.join(', ')} WHERE skill_id = ?`,
      values
    );

    return this.getById(id);
  }


  static async delete(id) {
    const [result] = await pool.query('DELETE FROM Skills WHERE skill_id = ?', [id]);
    return result.affectedRows > 0;
  }
}

module.exports = Skill;