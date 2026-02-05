const { pool } = require('../config/database');

class Employer {
  static async getAll({ page = 1, limit = 10, search, industry, verified, sortBy, sortOrder }) {
    const offset = (page - 1) * limit;
    let whereClause = '1=1';
    const params = [];

    if (search) {
      whereClause += ' AND (company_name LIKE ? OR company_description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    if (industry) {
      whereClause += ' AND industry = ?';
      params.push(industry);
    }

    if (verified !== undefined) {
      whereClause += ' AND verified = ?';
      params.push(verified);
    }

    const sortMap = {
      'company_name': 'e.company_name',
      'industry': 'e.industry',
      'verified': 'e.verified',
      'vacancies_count': 'vacancies_count'
    };

    let orderClause = '';
    if (sortBy && sortMap[sortBy]) {
      const orderBy = sortMap[sortBy];
      const orderDir = sortOrder === 'desc' ? 'DESC' : 'ASC';
      orderClause = `ORDER BY ${orderBy} ${orderDir}`;
    } else {
   
      orderClause = `ORDER BY e.employer_id ASC`;
    }

    const [countResult] = await pool.query(
      `SELECT COUNT(*) as total FROM Employer WHERE ${whereClause}`,
      params
    );

    const [rows] = await pool.query(
      `SELECT e.*, 
        (SELECT COUNT(*) FROM Vacancy WHERE employer_id = e.employer_id) as vacancies_count
       FROM Employer e
       WHERE ${whereClause}
       ${orderClause}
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
      `SELECT e.*, 
        (SELECT COUNT(*) FROM Vacancy WHERE employer_id = e.employer_id) as vacancies_count
       FROM Employer e WHERE e.employer_id = ?`,
      [id]
    );
    return rows[0];
  }

  static async getByUserId(userId) {
    const [rows] = await pool.query(
      `SELECT e.*, 
        (SELECT COUNT(*) FROM Vacancy WHERE employer_id = e.employer_id) as vacancies_count
       FROM Employer e WHERE e.user_id = ?`,
      [userId]
    );
    return rows[0];
  }

  static async create(data) {
    const {
      company_name, company_description, industry, website,
      phone, address, logo_url, verified = 0, user_id
    } = data;

    const [result] = await pool.query(
      `INSERT INTO Employer 
       (company_name, company_description, industry, website, phone, address, logo_url, verified, user_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [company_name, company_description, industry, website, phone, address, logo_url, verified, user_id]
    );

    return this.getById(result.insertId);
  }

  static async update(id, data) {
    const allowedFields = ['company_name', 'company_description', 'industry', 'website', 'phone', 'address', 'logo_url', 'verified', 'user_id'];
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
    await pool.query(`UPDATE Employer SET ${fields.join(', ')} WHERE employer_id = ?`, values);

    return this.getById(id);
  }

  static async delete(id) {
    const [result] = await pool.query('DELETE FROM Employer WHERE employer_id = ?', [id]);
    return result.affectedRows > 0;
  }
}

module.exports = Employer;