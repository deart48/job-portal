const Employee = require('../models/Employee');
const { asyncHandler } = require('../middleware/errorHandler');

exports.getAll = asyncHandler(async (req, res) => {
  const { page, limit, search, education, location } = req.query;
  
  const result = await Employee.getAll({
    page: parseInt(page) || 1,
    limit: parseInt(limit) || 10,
    search,
    education,
    location
  });

  res.json({ success: true, ...result });
});

exports.getById = asyncHandler(async (req, res) => {
  const employee = await Employee.getById(req.params.id);
  if (!employee) {
    return res.status(404).json({ success: false, message: 'Соискатель не найден' });
  }
  res.json({ success: true, data: employee });
});

exports.create = asyncHandler(async (req, res) => {
  const profileData = {
    ...req.body,
    user_id: req.user.user_id
  };
  const employee = await Employee.create(profileData);
  res.status(201).json({ success: true, message: 'Соискатель добавлен', data: employee });
});

exports.update = asyncHandler(async (req, res) => {
  const existing = await Employee.getById(req.params.id);
  if (!existing) {
    return res.status(404).json({ success: false, message: 'Соискатель не найден' });
  }
  const employee = await Employee.update(req.params.id, req.body);
  res.json({ success: true, message: 'Данные соискателя обновлены', data: employee });
});

exports.delete = asyncHandler(async (req, res) => {
  const deleted = await Employee.delete(req.params.id);
  if (!deleted) {
    return res.status(404).json({ success: false, message: 'Соискатель не найден' });
  }
  res.json({ success: true, message: 'Соискатель удалён' });
});