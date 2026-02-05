const { pool } = require('../config/database');

class Response {
  static async getAll({ page = 1, limit = 10, status, vacancyId, employeeId, employerId, dateFrom, dateTo, search }) {
    const offset = (page - 1) * limit;
    let whereClause = '1=1';
    const params = [];

    if (status) {
      whereClause += ' AND r.status = ?';
      params.push(status);
    }

    if (vacancyId) {
      whereClause += ' AND r.vacancy_id = ?';
      params.push(vacancyId);
    }

    if (employeeId) {
      whereClause += ' AND r.employee_id = ?';
      params.push(employeeId);
    }

    if (employerId) {
      whereClause += ' AND v.employer_id = ?';
      params.push(employerId);
    }

    if (dateFrom) {
      whereClause += ' AND r.application_date >= ?';
      params.push(dateFrom);
    }

    if (dateTo) {
      whereClause += ' AND r.application_date <= ?';
      params.push(dateTo);
    }

    if (search) {
      whereClause += ' AND (v.title LIKE ? OR emp.company_name LIKE ? OR e.last_name LIKE ? OR e.first_name LIKE ?)';
      const searchParam = `%${search}%`;
      params.push(searchParam, searchParam, searchParam, searchParam);
    }

    const [countResult] = await pool.query(
      `SELECT COUNT(*) as total 
       FROM Response r 
       LEFT JOIN Vacancy v ON r.vacancy_id = v.vacancy_id
       LEFT JOIN Employee e ON r.employee_id = e.employee_id
       LEFT JOIN Employer emp ON v.employer_id = emp.employer_id
       WHERE ${whereClause}`,
      params
    );

    const [rows] = await pool.query(
      `SELECT r.*,
        v.title as vacancy_title,
        e.first_name as employee_first_name,
        e.last_name as employee_last_name,
        emp.company_name as employer_name
       FROM Response r
       LEFT JOIN Vacancy v ON r.vacancy_id = v.vacancy_id
       LEFT JOIN Employee e ON r.employee_id = e.employee_id
       LEFT JOIN Employer emp ON v.employer_id = emp.employer_id
       WHERE ${whereClause}
       ORDER BY r.application_date DESC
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
      `SELECT r.*,
        v.title as vacancy_title,
        e.first_name as employee_first_name,
        e.last_name as employee_last_name,
        e.email as employee_email,
        e.phone as employee_phone,
        emp.company_name as employer_name
       FROM Response r
       LEFT JOIN Vacancy v ON r.vacancy_id = v.vacancy_id
       LEFT JOIN Employee e ON r.employee_id = e.employee_id
       LEFT JOIN Employer emp ON v.employer_id = emp.employer_id
       WHERE r.application_id = ?`,
      [id]
    );
    return rows[0];
  }

  static async create(data) {
    const { vacancy_id, employee_id, status = 'pending', message_to_employer, resume_url } = data;

    const [result] = await pool.query(
      `INSERT INTO Response (vacancy_id, employee_id, status, message_to_employer, resume_url)
       VALUES (?, ?, ?, ?, ?)`,
      [vacancy_id, employee_id, status, message_to_employer, resume_url]
    );

    return this.getById(result.insertId);
  }

  static async update(id, data) {
    const allowedFields = ['status', 'message_to_employer', 'resume_url'];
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
    await pool.query(`UPDATE Response SET ${fields.join(', ')} WHERE application_id = ?`, values);

    return this.getById(id);
  }

  static async updateStatus(id, status) {
    await pool.query('UPDATE Response SET status = ? WHERE application_id = ?', [status, id]);
    return this.getById(id);
  }

  static async delete(id) {
    const [result] = await pool.query('DELETE FROM Response WHERE application_id = ?', [id]);
    return result.affectedRows > 0;
  }
}

module.exports = Response;