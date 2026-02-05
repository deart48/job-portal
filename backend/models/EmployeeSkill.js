const { pool } = require('../config/database');

class EmployeeSkill {
  static async getByEmployeeId(employeeId) {
    const [rows] = await pool.query(
      `SELECT es.*, s.skill_name, s.category 
       FROM EmployeeSkills es
       JOIN Skills s ON es.skill_id = s.skill_id
       WHERE es.employee_id = ?`,
      [employeeId]
    );
    return rows;
  }

  static async add(data) {
    const { employee_id, skill_id, proficiency_level = 'junior' } = data;

    const [result] = await pool.query(
      `INSERT INTO EmployeeSkills (employee_id, skill_id, proficiency_level)
       VALUES (?, ?, ?)`,
      [employee_id, skill_id, proficiency_level]
    );

    return result.insertId;
  }

  static async remove(id) {
    const [result] = await pool.query('DELETE FROM EmployeeSkills WHERE employee_skills_id = ?', [id]);
    return result.affectedRows > 0;
  }
}

module.exports = EmployeeSkill;