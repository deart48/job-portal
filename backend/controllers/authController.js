const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Employee = require('../models/Employee');
const Employer = require('../models/Employer');

const JWT_SECRET = process.env.JWT_SECRET || 'secret_key_123';

class AuthController {
  static async register(req, res, next) {
    try {
      const { username, email, password, role } = req.body;

      if (!username || !email || !password || !role) {
        return res.status(400).json({ success: false, message: 'Все поля обязательны' });
      }

      const existingUser = await User.getByEmail(email);
      if (existingUser) {
        return res.status(400).json({ success: false, message: 'Пользователь с таким email уже существует' });
      }

      const salt = await bcrypt.genSalt(10);
      const password_hash = await bcrypt.hash(password, salt);

      const user = await User.create({
        username,
        email,
        password_hash,
        role,
        status: 'active'
      });

      const token = jwt.sign(
        { user_id: user.user_id, role: user.role },
        JWT_SECRET,
        { expiresIn: '24h' }
      );

      res.status(201).json({
        success: true,
        token,
        user: {
          user_id: user.user_id,
          username: user.username,
          email: user.email,
          role: user.role
        }
      });
    } catch (error) {
      next(error);
    }
  }

  static async login(req, res, next) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ success: false, message: 'Введите email и пароль' });
      }

      const user = await User.getByEmail(email);
      if (!user) {
        return res.status(401).json({ success: false, message: 'Неверные учетные данные' });
      }

      if (user.status !== 'active') {
        return res.status(403).json({ success: false, message: 'Аккаунт отключен или удален' });
      }

      const isMatch = await bcrypt.compare(password, user.password_hash);
      if (!isMatch) {
        return res.status(401).json({ success: false, message: 'Неверные учетные данные' });
      }

      const token = jwt.sign(
        { user_id: user.user_id, role: user.role },
        JWT_SECRET,
        { expiresIn: '24h' }
      );

      let profile = null;
      if (user.role === 'employee') {
        profile = await Employee.getByUserId(user.user_id);
      } else if (user.role === 'employer') {
        profile = await Employer.getByUserId(user.user_id);
      }

      res.json({
        success: true,
        token,
        user: {
          user_id: user.user_id,
          username: user.username,
          email: user.email,
          role: user.role,
          profile
        }
      });
    } catch (error) {
      next(error);
    }
  }

  static async getMe(req, res, next) {
    try {
      const user = await User.getById(req.user.user_id);
      if (!user) {
        return res.status(404).json({ success: false, message: 'Пользователь не найден' });
      }

      let profile = null;
      if (user.role === 'employee') {
        profile = await Employee.getByUserId(user.user_id);
      } else if (user.role === 'employer') {
        profile = await Employer.getByUserId(user.user_id);
      }

      res.json({
        success: true,
        user: {
          ...user,
          profile 
        }
      });
    } catch (error) {
      next(error);
    }
  }
  static async deleteMe(req, res, next) {
    try {
      const deleted = await User.delete(req.user.user_id);
      if (!deleted) {
        return res.status(404).json({ success: false, message: 'Пользователь не найден' });
      }
      res.json({ success: true, message: 'Аккаунт успешно удален' });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = AuthController;