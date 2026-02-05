const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
  if (req.method === 'OPTIONS') {
    return next();
  }

  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return res.status(401).json({ 
        success: false, 
        message: 'Нет авторизации' 
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret_key_123');
    req.user = decoded;
    next();
  } catch (e) {
    return res.status(401).json({ 
      success: false, 
      message: 'Неверный токен авторизации' 
    });
  }
};

module.exports = authMiddleware;