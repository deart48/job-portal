const User = require('../models/User');
const Employee = require('../models/Employee');
const Employer = require('../models/Employer');
const { asyncHandler } = require('../middleware/errorHandler');

exports.getAll = asyncHandler(async (req, res) => {
  const { page, limit, role, status, search } = req.query;
  
  const result = await User.getAll({
    page: parseInt(page) || 1,
    limit: parseInt(limit) || 10,
    role,
    status,
    search
  });

  res.json({
    success: true,
    ...result
  });
});

exports.getById = asyncHandler(async (req, res) => {
  const user = await User.getById(req.params.id);
  
  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'Пользователь не найден'
    });
  }

  let profile = null;
  if (user.role === 'employee') {
    profile = await Employee.getByUserId(user.user_id);

    if (profile) {
      profile = await Employee.getById(profile.employee_id);
    }
  } else if (user.role === 'employer') {
    profile = await Employer.getByUserId(user.user_id);
  }

  res.json({
    success: true,
    data: {
      ...user,
      profile
    }
  });
});

exports.update = asyncHandler(async (req, res) => {
  const { profile, ...userData } = req.body;
  

  const user = await User.update(req.params.id, userData);
  

  let updatedProfile = null;
  if (profile && Object.keys(profile).length > 0) {
    if (user.role === 'employee') {
      const existingProfile = await Employee.getByUserId(user.user_id);
      if (existingProfile) {
        updatedProfile = await Employee.update(existingProfile.employee_id, profile);
      }
    } else if (user.role === 'employer') {
      const existingProfile = await Employer.getByUserId(user.user_id);
      if (existingProfile) {
        updatedProfile = await Employer.update(existingProfile.employer_id, profile);
      }
    }
  }

  res.json({
    success: true,
    message: 'Пользователь обновлен',
    data: {
      ...user,
      profile: updatedProfile
    }
  });
});

exports.delete = asyncHandler(async (req, res) => {
  const deleted = await User.delete(req.params.id);
  
  if (!deleted) {
    return res.status(404).json({
      success: false,
      message: 'Пользователь не найден'
    });
  }

  res.json({
    success: true,
    message: 'Пользователь удален'
  });
});