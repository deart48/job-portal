const Response = require('../models/Response');
const { asyncHandler } = require('../middleware/errorHandler');

exports.getAll = asyncHandler(async (req, res) => {
  const { page, limit, status, vacancyId, employeeId, employerId, dateFrom, dateTo, search } = req.query;
  
  const result = await Response.getAll({
    page: parseInt(page) || 1,
    limit: parseInt(limit) || 10,
    status,
    vacancyId: parseInt(vacancyId) || null,
    employeeId: parseInt(employeeId) || null,
    employerId: parseInt(employerId) || null,
    dateFrom,
    dateTo,
    search
  });

  res.json({
    success: true,
    ...result
  });
});

exports.getById = asyncHandler(async (req, res) => {
  const response = await Response.getById(req.params.id);
  
  if (!response) {
    return res.status(404).json({
      success: false,
      message: 'Заявка не найдена'
    });
  }

  res.json({
    success: true,
    data: response
  });
});

exports.create = asyncHandler(async (req, res) => {
  const { vacancy_id, employee_id } = req.body;

  const existing = await Response.getAll({ vacancyId: vacancy_id, employeeId: employee_id });
  if (existing.data.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Вы уже подали заявку на эту вакансию'
    });
  }

  const response = await Response.create(req.body);
  
  res.status(201).json({
    success: true,
    message: 'Заявка успешно отправлена',
    data: response
  });
});

exports.update = asyncHandler(async (req, res) => {
  const existing = await Response.getById(req.params.id);
  
  if (!existing) {
    return res.status(404).json({
      success: false,
      message: 'Заявка не найдена'
    });
  }

  const response = await Response.update(req.params.id, req.body);
  
  res.json({
    success: true,
    message: 'Заявка успешно обновлена',
    data: response
  });
});

exports.updateStatus = asyncHandler(async (req, res) => {
  const existing = await Response.getById(req.params.id);
  
  if (!existing) {
    return res.status(404).json({
      success: false,
      message: 'Заявка не найдена'
    });
  }

  const response = await Response.updateStatus(req.params.id, req.body.status);
  
  res.json({
    success: true,
    message: 'Статус заявки обновлён',
    data: response
  });
});

exports.delete = asyncHandler(async (req, res) => {
  const deleted = await Response.delete(req.params.id);
  
  if (!deleted) {
    return res.status(404).json({
      success: false,
      message: 'Заявка не найдена'
    });
  }

  res.json({
    success: true,
    message: 'Заявка успешно удалена'
  });
});