const Vacancy = require('../models/Vacancy');
const Employer = require('../models/Employer');
const { asyncHandler } = require('../middleware/errorHandler');

exports.getAll = asyncHandler(async (req, res) => {
  const { page, limit, search, position_type, salaryMin, salaryMax, employerId, location, status, sortBy, sortOrder } = req.query;
  
  let filterStatus = status;
  let canViewAll = false;

  if (req.user) {
    if (req.user.role === 'admin') {
      canViewAll = true;
    } else if (req.user.role === 'employer') {
        const employer = await Employer.getByUserId(req.user.user_id);
        if (employer && employerId && parseInt(employerId) === employer.employer_id) {
            canViewAll = true;
        }
    }
  }

  if (!canViewAll) {
    filterStatus = 'open';
  }

  const result = await Vacancy.getAll({
    page: parseInt(page) || 1,
    limit: parseInt(limit) || 10,
    search,
    position_type,
    salaryMin: parseFloat(salaryMin) || null,
    salaryMax: parseFloat(salaryMax) || null,
    employerId: parseInt(employerId) || null,
    location,
    status: filterStatus,
    sortBy,
    sortOrder
  });

  res.json({
    success: true,
    ...result
  });
});

exports.getById = asyncHandler(async (req, res) => {
  const vacancy = await Vacancy.getById(req.params.id);
  
  if (!vacancy) {
    return res.status(404).json({
      success: false,
      message: 'Вакансия не найдена'
    });
  }

  res.json({
    success: true,
    data: vacancy
  });
});

exports.create = asyncHandler(async (req, res) => {
  let { title, description, salary_min, salary_max, location, position_type, status, employer_id, skills, work_schedule } = req.body;
  
  // Обработка навыков
  let processedSkills = [];
  if (skills) {
    let skillsArray = skills;
    if (!Array.isArray(skillsArray)) {
       skillsArray = [skillsArray];
    }
    processedSkills = skillsArray
        .map(s => parseInt(s, 10))
        .filter(n => !isNaN(n) && n > 0);
  }

  if (req.user.role === 'employer') {
      const employer = await Employer.getByUserId(req.user.user_id);
      if (!employer) {
          return res.status(403).json({ success: false, message: 'Профиль работодателя не найден. Пожалуйста, заполните профиль.' });
      }
      employer_id = employer.employer_id;
  } else if (req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Нет прав на создание вакансии' });
  }

  if (!employer_id) {
     return res.status(400).json({ success: false, message: 'ID работодателя обязателен' });
  }

  const vacancyData = {
    employer_id,
    title,
    description,
    salary_min: salary_min || null,
    salary_max: salary_max || null,
    location,
    position_type,
    work_schedule,
    status: status || 'open',
    skills: processedSkills
  };

  const vacancy = await Vacancy.create(vacancyData);
  
  res.status(201).json({
    success: true,
    message: 'Вакансия успешно создана',
    data: vacancy
  });
});

exports.update = asyncHandler(async (req, res) => {
  const data = req.body;
  

  if (req.body.skills !== undefined && req.body.skills !== null) {
    let rawSkills = req.body.skills;
    

    if (rawSkills === '') {
        data.skills = [];
    } else {
        if (!Array.isArray(rawSkills)) {
           rawSkills = [rawSkills];
        }

        data.skills = rawSkills
            .map(s => parseInt(s, 10))
            .filter(n => !isNaN(n) && n > 0);
    }
  } 

  const existing = await Vacancy.getById(req.params.id);
  
  if (!existing) {
    return res.status(404).json({
      success: false,
      message: 'Вакансия не найдена'
    });
  }

  if (req.user.role !== 'admin') {
      if (req.user.role !== 'employer') {
          return res.status(403).json({ success: false, message: 'Нет прав' });
      }
      const employer = await Employer.getByUserId(req.user.user_id);
      if (!employer || existing.employer_id !== employer.employer_id) {
          return res.status(403).json({ success: false, message: 'Вы не можете редактировать эту вакансию' });
      }
  }

  const vacancy = await Vacancy.update(req.params.id, data);
  
  res.json({
    success: true,
    message: 'Вакансия успешно обновлена',
    data: vacancy
  });
});

exports.delete = asyncHandler(async (req, res) => {
  const existing = await Vacancy.getById(req.params.id);
  
  if (!existing) {
    return res.status(404).json({
      success: false,
      message: 'Вакансия не найдена'
    });
  }

  if (req.user.role !== 'admin') {
      if (req.user.role !== 'employer') {
          return res.status(403).json({ success: false, message: 'Нет прав' });
      }
      const employer = await Employer.getByUserId(req.user.user_id);
      if (!employer || existing.employer_id !== employer.employer_id) {
          return res.status(403).json({ success: false, message: 'Вы не можете удалить эту вакансию' });
      }
  }

  await Vacancy.delete(req.params.id);

  res.json({
    success: true,
    message: 'Вакансия успешно удалена'
  });
});