const { body, param, query, validationResult } = require('express-validator');


const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Ошибка валидации',
      errors: errors.array().map(err => ({
        field: err.path,
        message: err.msg
      }))
    });
  }
  next();
};

const validateVacancy = [
  body('title')
    .trim()
    .notEmpty().withMessage('Название обязательно')
    .isLength({ min: 3, max: 200 }).withMessage('Название: 3-200 символов'),
  body('description')
    .trim()
    .notEmpty().withMessage('Описание обязательно')
    .isLength({ min: 20, max: 5000 }).withMessage('Описание: 20-5000 символов'),
  body('employer_id')
    .notEmpty().withMessage('Работодатель обязателен')
    .isInt({ min: 1 }).withMessage('Неверный ID работодателя'),
  body('salary_min')
    .optional({ nullable: true })
    .isFloat({ min: 0, max: 99999999.99 }).withMessage('Зарплата должна быть от 0 до 99 999 999.99'),
  body('salary_max')
    .optional({ nullable: true })
    .isFloat({ min: 0, max: 99999999.99 }).withMessage('Зарплата должна быть от 0 до 99 999 999.99'),
  body('position_type')
    .optional()
    .isIn(['full-time', 'part-time']).withMessage('Неверный тип занятости'),
  validate
];


const validateEmployee = [
  body('first_name')
    .trim()
    .notEmpty().withMessage('Имя обязательно')
    .isLength({ min: 2, max: 50 }).withMessage('Имя: 2-50 символов'),
  body('last_name')
    .trim()
    .notEmpty().withMessage('Фамилия обязательна')
    .isLength({ min: 2, max: 50 }).withMessage('Фамилия: 2-50 символов'),
  body('email')
    .trim()
    .notEmpty().withMessage('Email обязателен')
    .isEmail().withMessage('Неверный формат email'),
  body('phone')
    .trim()
    .notEmpty().withMessage('Телефон обязателен'),
  body('birth_date')
    .notEmpty().withMessage('Дата рождения обязательна')
    .isISO8601().withMessage('Неверный формат даты'),
  body('education')
    .optional()
    .trim(),
  body('work_experience')
    .optional()
    .isArray().withMessage('Опыт работы должен быть массивом'),
  body('work_experience.*.company_name')
    .optional()
    .notEmpty().withMessage('Название компании обязательно'),
  body('work_experience.*.position')
    .optional()
    .notEmpty().withMessage('Должность обязательна'),
  body('work_experience.*.start_date')
    .optional()
    .isISO8601().withMessage('Неверный формат даты начала'),
  validate
];


const validateEmployer = [
  body('company_name')
    .trim()
    .notEmpty().withMessage('Название компании обязательно')
    .isLength({ min: 2, max: 200 }).withMessage('Название: 2-200 символов'),
  body('company_description')
    .optional()
    .trim(),
  body('industry')
    .optional()
    .trim(),
  body('email')
    .optional()
    .trim()
    .isEmail().withMessage('Неверный формат email'),
  body('phone')
    .trim()
    .notEmpty().withMessage('Телефон обязателен'),
  validate
];


const validateSkill = [
  body('skill_name')
    .trim()
    .notEmpty().withMessage('Название навыка обязательно')
    .isLength({ min: 1, max: 50 }).withMessage('Название: 1-50 символов'),
  body('category')
    .trim()
    .notEmpty().withMessage('Категория обязательна'),
  validate
];


const validateResponse = [
  body('vacancy_id')
    .notEmpty().withMessage('Вакансия обязательна')
    .isInt({ min: 1 }).withMessage('Неверный ID вакансии'),
  body('employee_id')
    .notEmpty().withMessage('Соискатель обязателен')
    .isInt({ min: 1 }).withMessage('Неверный ID соискателя'),
  body('status')
    .optional()
    .isIn(['pending', 'reviewed', 'rejected', 'accepted', 'withdrawn']).withMessage('Неверный статус'),
  validate
];


const paginationRules = [
  query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('Страница должна быть положительным числом'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 1000 }).withMessage('Лимит: 1-1000'),
  validate
];

module.exports = {
  validate,
  validateVacancy,
  validateEmployee,
  validateEmployer,
  validateSkill,
  validateResponse,
  paginationRules
};