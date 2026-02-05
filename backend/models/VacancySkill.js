const { pool } = require('../config/database');

class VacancySkill {
  static async getByVacancyId(vacancyId) {
    const [rows] = await pool.query(
      `SELECT vs.*, s.skill_name, s.category 
       FROM VacancySkill vs
       JOIN Skills s ON vs.skill_id = s.skill_id
       WHERE vs.vacancy_id = ?`,
      [vacancyId]
    );
    return rows;
  }

  static async add(data) {
    const { vacancy_id, skill_id, required = true, priority = 'medium' } = data;

    const [result] = await pool.query(
      `INSERT INTO VacancySkill (vacancy_id, skill_id, required, priority)
       VALUES (?, ?, ?, ?)`,
      [vacancy_id, skill_id, required, priority]
    );

    return result.insertId;
  }

  static async remove(id) {
    const [result] = await pool.query('DELETE FROM VacancySkill WHERE vacancy_skill_id = ?', [id]);
    return result.affectedRows > 0;
  }
}

module.exports = VacancySkill;