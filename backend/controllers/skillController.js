const Skill = require('../models/Skill');
const { asyncHandler } = require('../middleware/errorHandler');

exports.getAll = asyncHandler(async (req, res) => {
  const { page, limit, search, category } = req.query;
  
  const result = await Skill.getAll({
    page: parseInt(page) || 1,
    limit: parseInt(limit) || 10,
    search,
    category
  });

  res.json({
    success: true,
    ...result
  });
});

exports.getById = asyncHandler(async (req, res) => {
  const skill = await Skill.getById(req.params.id);
  if (!skill) {
    return res.status(404).json({ success: false, message: 'Навык не найден' });
  }
  res.json({ success: true, data: skill });
});

exports.create = asyncHandler(async (req, res) => {
  const skill = await Skill.create(req.body);
  res.status(201).json({ success: true, message: 'Навык добавлен', data: skill });
});

exports.update = asyncHandler(async (req, res) => {
  const existing = await Skill.getById(req.params.id);
  if (!existing) {
    return res.status(404).json({ success: false, message: 'Навык не найден' });
  }
  const skill = await Skill.update(req.params.id, req.body);
  res.json({ success: true, message: 'Навык обновлён', data: skill });
});

exports.delete = asyncHandler(async (req, res) => {
  const deleted = await Skill.delete(req.params.id);
  if (!deleted) {
    return res.status(404).json({ success: false, message: 'Навык не найден' });
  }
  res.json({ success: true, message: 'Навык удалён' });
});