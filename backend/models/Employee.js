const { pool } = require('../config/database');

class Employee {
  static async getAll({ page = 1, limit = 10, search, education, location }) {
    const offset = (page - 1) * limit;
    let whereClause = '1=1';
    const params = [];

    if (search) {
      whereClause += ' AND (e.first_name LIKE ? OR e.last_name LIKE ? OR e.email LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    if (education) {
      whereClause += ' AND e.education LIKE ?';
      params.push(`%${education}%`);
    }

    if (location) {
      whereClause += ' AND e.location LIKE ?';
      params.push(`%${location}%`);
    }

    const [countResult] = await pool.query(
      `SELECT COUNT(*) as total FROM Employee e WHERE ${whereClause}`,
      params
    );

    const [rows] = await pool.query(
      `SELECT e.*, 
        TIMESTAMPDIFF(YEAR, e.birth_date, CURDATE()) as age,
        (SELECT COUNT(*) FROM Response WHERE employee_id = e.employee_id) as applications_count
       FROM Employee e
       WHERE ${whereClause}
       ORDER BY e.last_name ASC, e.first_name ASC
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
        TIMESTAMPDIFF(YEAR, e.birth_date, CURDATE()) as age,
        (
          SELECT JSON_ARRAYAGG(
            JSON_OBJECT(
              'work_experience_id', we.experience_id,
              'company_name', we.company_name,
              'position', we.position,
              'start_date', we.start_date,
              'end_date', we.end_date,
              'description', we.description
            )
          )
          FROM WorkExperience we
          WHERE we.employee_id = e.employee_id
        ) as work_experience
       FROM Employee e
       WHERE e.employee_id = ?`,
      [id]
    );

    if (rows[0] && rows[0].work_experience) {
      if (typeof rows[0].work_experience === 'string') {
        try {
          rows[0].work_experience = JSON.parse(rows[0].work_experience);
        } catch (e) {
          console.error('Error parsing work_experience JSON:', e);
          rows[0].work_experience = [];
        }
      }
    } else if (rows[0]) {
        rows[0].work_experience = [];
    }

    return rows[0];
  }

  static async getByUserId(userId) {
    const [rows] = await pool.query(
      `SELECT e.*, 
        TIMESTAMPDIFF(YEAR, e.birth_date, CURDATE()) as age
       FROM Employee e
       WHERE e.user_id = ?`,
      [userId]
    );
    return rows[0];
  }

  static async create(data) {
    const {
      first_name, last_name, phone, email, birth_date,
      location, resume_url, education, user_id, work_experience
    } = data;

    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      const [result] = await connection.query(
        `INSERT INTO Employee 
         (first_name, last_name, phone, email, birth_date, location, resume_url, education, user_id)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [first_name, last_name, phone, email, birth_date, location, resume_url, education, user_id]
      );

      const employeeId = result.insertId;

      if (work_experience && Array.isArray(work_experience) && work_experience.length > 0) {
         const experienceValues = work_experience.map(exp => [
           employeeId, 
           exp.company_name, 
           exp.position, 
           exp.start_date, 
           exp.end_date || null, 
           exp.description || ''
         ]);
         
         await connection.query(
           'INSERT INTO WorkExperience (employee_id, company_name, position, start_date, end_date, description) VALUES ?',
           [experienceValues]
         );
      }

      await connection.commit();
      return this.getById(employeeId);
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  static async update(id, data) {
    const allowedFields = ['first_name', 'last_name', 'phone', 'email', 'birth_date', 'location', 'resume_url', 'education', 'user_id'];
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
        await connection.query(`UPDATE Employee SET ${fields.join(', ')} WHERE employee_id = ?`, values);
      }

      if (data.work_experience && Array.isArray(data.work_experience)) {

        await connection.query('DELETE FROM WorkExperience WHERE employee_id = ?', [id]);
        

        if (data.work_experience.length > 0) {
           const experienceValues = data.work_experience.map(exp => [
             id, 
             exp.company_name, 
             exp.position, 
             exp.start_date, 
             exp.end_date || null, 
             exp.description || ''
           ]);
           
           await connection.query(
             'INSERT INTO WorkExperience (employee_id, company_name, position, start_date, end_date, description) VALUES ?',
             [experienceValues]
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
    const [result] = await pool.query('DELETE FROM Employee WHERE employee_id = ?', [id]);
    return result.affectedRows > 0;
  }
}

module.exports = Employee;