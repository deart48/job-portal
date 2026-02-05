const { pool } = require('../config/database');
const { asyncHandler } = require('../middleware/errorHandler');

exports.getSummary = asyncHandler(async (req, res) => {
  const [[vacancies]] = await pool.query("SELECT COUNT(*) as total, SUM(status = 'open') as active FROM Vacancy");
  const [[employees]] = await pool.query('SELECT COUNT(*) as total FROM Employee');
  const [[employers]] = await pool.query('SELECT COUNT(*) as total, SUM(verified) as active FROM Employer');
  const [[responses]] = await pool.query('SELECT COUNT(*) as total FROM Response WHERE application_date >= DATE_SUB(NOW(), INTERVAL 30 DAY)');
  const [[todayResponses]] = await pool.query('SELECT COUNT(*) as total FROM Response WHERE DATE(application_date) = CURDATE()');
  const [[avgSalary]] = await pool.query('SELECT AVG((salary_min + salary_max) / 2) as avg FROM Vacancy WHERE salary_min IS NOT NULL');
  const [[accepted]] = await pool.query("SELECT COUNT(*) as total FROM Response WHERE status = 'accepted'");

  res.json({
    success: true,
    data: {
      totalVacancies: vacancies.total,
      activeVacancies: vacancies.active || 0,
      totalApplicants: employees.total,
      activeApplicants: employees.total || 0,
      totalEmployers: employers.total,
      monthlyApplications: responses.total,
      todayApplications: todayResponses.total,
      avgSalary: Math.round(avgSalary.avg) || 0,
      employed: accepted.total
    }
  });
});

exports.getVacancyStats = asyncHandler(async (req, res) => {
  const [rows] = await pool.query(`
    SELECT s.skill_name as specialty, COUNT(v.vacancy_id) as count
    FROM Skills s
    JOIN VacancySkill vs ON s.skill_id = vs.skill_id
    JOIN Vacancy v ON vs.vacancy_id = v.vacancy_id
    WHERE v.status = 'open'
    GROUP BY s.skill_id, s.skill_name
    ORDER BY count DESC
    LIMIT 10
  `);

  res.json({ success: true, data: rows });
});

exports.getApplicationStats = asyncHandler(async (req, res) => {
  const [rows] = await pool.query(`
    SELECT status, COUNT(*) as value
    FROM Response
    GROUP BY status
  `);

  const statusLabels = {
    pending: 'Ожидает',
    reviewed: 'Просмотрено',
    accepted: 'Принято',
    rejected: 'Отклонено',
    withdrawn: 'Отозвано'
  };

  res.json({
    success: true,
    data: rows.map(r => ({
      name: statusLabels[r.status] || r.status,
      value: r.value
    }))
  });
});

exports.getSalaryStats = asyncHandler(async (req, res) => {
  const [rows] = await pool.query(`
    SELECT 
      DATE_FORMAT(posted_date, '%Y-%m') as month,
      AVG((salary_min + salary_max) / 2) as avgSalary
    FROM Vacancy
    WHERE salary_min IS NOT NULL AND posted_date >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
    GROUP BY DATE_FORMAT(posted_date, '%Y-%m')
    ORDER BY month
  `);

  res.json({
    success: true,
    data: rows.map(r => ({
      month: r.month,
      avgSalary: Math.round(r.avgSalary)
    }))
  });
});