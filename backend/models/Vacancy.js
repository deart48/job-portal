const { pool } = require('../config/database');
const fs = require('fs');
const path = require('path');

class Vacancy {
  static async getAll({ 
    page = 1,
    limit = 20,
    search,
    position_type,
    salaryMin,
    salaryMax,
    employerId,
    location,
    status,
    sortBy,
    sortOrder
  }) {
    const offset = (page - 1) * limit;
    let whereClause = '1=1';
    const params = [];

    if (status) {
      whereClause += ' AND v.status = ?';
      params.push(status);
    }

    if (search) {
      whereClause += ' AND (v.title LIKE ? OR v.description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    if (position_type) {
      whereClause += ' AND v.position_type = ?';
      params.push(position_type);
    }

    if (salaryMin) {
      whereClause += ' AND v.salary_max >= ?';
      params.push(salaryMin);
    }

    if (salaryMax) {
      whereClause += ' AND v.salary_min <= ?';
      params.push(salaryMax);
    }

    if (employerId) {
      whereClause += ' AND v.employer_id = ?';
      params.push(employerId);
    }

    if (location) {
      whereClause += ' AND v.location LIKE ?';
      params.push(`%${location}%`);
    }

    const sortMap = {
      'title': 'v.title',
      'employer_name': 'e.company_name',
      'salary': 'v.salary_min',
      'location': 'v.location',
      'posted_date': 'v.posted_date',
      'status': 'v.status',
      'position_type': 'v.position_type'
    };

    const orderBy = sortMap[sortBy] || 'v.posted_date';
    const orderDir = sortOrder === 'asc' ? 'ASC' : 'DESC';

    const [countResult] = await pool.query(
      `SELECT COUNT(*) as total FROM Vacancy v WHERE ${whereClause}`,
      params
    );

    const [rows] = await pool.query(
      `SELECT v.*, 
        e.company_name as employer_name,
        (SELECT COUNT(*) FROM Response WHERE vacancy_id = v.vacancy_id) as applications_count
       FROM Vacancy v
       LEFT JOIN Employer e ON v.employer_id = e.employer_id
       WHERE ${whereClause}
       ORDER BY ${orderBy} ${orderDir}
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
    const [rows] = await pool.query(`
      SELECT 
        v.*, 
        e.company_name as employer_name, 
        u.email as employer_email,
        (
          SELECT JSON_ARRAYAGG(JSON_OBJECT('skill_id', s.skill_id, 'name', s.skill_name))
          FROM Skills s
          JOIN VacancySkill vs ON s.skill_id = vs.skill_id
          WHERE vs.vacancy_id = v.vacancy_id
        ) as skills
      FROM Vacancy v
      LEFT JOIN Employer e ON v.employer_id = e.employer_id
      LEFT JOIN User u ON e.user_id = u.user_id
      WHERE v.vacancy_id = ?
    `, [id]);
    

    if (rows[0]) {
      if (rows[0].skills) {
        if (typeof rows[0].skills === 'string') {
          try {
            rows[0].skills = JSON.parse(rows[0].skills);
          } catch (e) {
            console.error('Error parsing skills JSON:', e);
            rows[0].skills = [];
          }
        }
      } else {
        rows[0].skills = [];
      }
    }
    
    return rows[0];
  }

  static async create(data) {
    const {
      employer_id, title, description, salary_min, salary_max,
      position_type = 'full-time', experience_level, required_level, location,
      work_schedule, status = 'open', skills
    } = data;

    console.log('Vacancy model create received skills:', skills);

    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      const [result] = await connection.query(
        `INSERT INTO Vacancy 
         (employer_id, title, description, salary_min, salary_max, position_type, experience_level, required_level, location, work_schedule, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [employer_id, title, description, salary_min, salary_max, position_type, experience_level, required_level, location, work_schedule, status]
      );

      const vacancyId = result.insertId;

      if (skills && Array.isArray(skills) && skills.length > 0) {
        const skillValues = skills.map(skillId => [vacancyId, skillId]);
        await connection.query(
          'INSERT INTO VacancySkill (vacancy_id, skill_id) VALUES ?',
          [skillValues]
        );
      }

      await connection.commit();
      return this.getById(vacancyId);
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  static async update(id, data) {
    try {
      const logPath = path.join(__dirname, '..', 'debug_log.txt');
      const logEntry = `${new Date().toISOString()} - Update Vacancy ${id} - Skills: ${JSON.stringify(data.skills)}\n`;
      fs.appendFileSync(logPath, logEntry);
    } catch (e) {
      console.error('Log error', e);
    }

    const allowedFields = ['title', 'description', 'salary_min', 'salary_max', 'position_type', 'experience_level', 'required_level', 'location', 'work_schedule', 'status'];
    const fields = [];
    const values = [];

    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined && allowedFields.includes(key)) {
        fields.push(`${key} = ?`);
        values.push(value);
      }
    });

    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      if (fields.length > 0) {
        values.push(id);
        await connection.query(`UPDATE Vacancy SET ${fields.join(', ')} WHERE vacancy_id = ?`, values);
      }

      if (data.skills && Array.isArray(data.skills)) {

        await connection.query('DELETE FROM VacancySkill WHERE vacancy_id = ?', [id]);
        

        if (data.skills.length > 0) {
           const skillValues = data.skills.map(skillId => [id, skillId]);
           await connection.query(
             'INSERT INTO VacancySkill (vacancy_id, skill_id) VALUES ?',
             [skillValues]
           );
        }
      }

      await connection.commit();
      return this.getById(id);
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  static async delete(id) {
    const [result] = await pool.query('DELETE FROM Vacancy WHERE vacancy_id = ?', [id]);
    return result.affectedRows > 0;
  }
}

module.exports = Vacancy;