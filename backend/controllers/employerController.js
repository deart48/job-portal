const Employer = require('../models/Employer');
const { asyncHandler } = require('../middleware/errorHandler');

exports.getAll = asyncHandler(async (req, res) => {
  const { page, limit, search, industry, verified, sortBy, sortOrder } = req.query;
  
  const result = await Employer.getAll({
    page: parseInt(page) || 1,
    limit: parseInt(limit) || 10,
    search,
    industry,
    verified,
    sortBy,
    sortOrder
  });

  res.json({ success: true, ...result });
});

exports.getById = asyncHandler(async (req, res) => {
  const employer = await Employer.getById(req.params.id);
  if (!employer) {
    return res.status(404).json({ success: false, message: 'Работодатель не найден' });
  }
  res.json({ success: true, data: employer });
});

exports.create = asyncHandler(async (req, res) => {
  const profileData = {
    ...req.body,
    user_id: req.user.user_id
  };
  const employer = await Employer.create(profileData);
  res.status(201).json({ success: true, message: 'Работодатель добавлен', data: employer });
});

exports.update = asyncHandler(async (req, res) => {
  const existing = await Employer.getById(req.params.id);
  if (!existing) {
    return res.status(404).json({ success: false, message: 'Работодатель не найден' });
  }
  const employer = await Employer.update(req.params.id, req.body);
  res.json({ success: true, message: 'Работодатель обновлён', data: employer });
});

exports.delete = asyncHandler(async (req, res) => {
  const deleted = await Employer.delete(req.params.id);
  if (!deleted) {
    return res.status(404).json({ success: false, message: 'Работодатель не найден' });
  }
  res.json({ success: true, message: 'Работодатель удалён' });
});