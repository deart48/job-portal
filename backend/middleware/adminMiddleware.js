const adminMiddleware = (req, res, next) => {
  if (req.method === 'OPTIONS') {
    return next();
  }

  try {
    if (!req.user) {
      return res.status(401).json({ 
        success: false, 
        message: 'Нет авторизации' 
      });
    }

    if (req.user.role !== 'admin') {
      return res.status(403).json({ 
        success: false, 
        message: 'Доступ запрещен. Требуются права администратора.' 
      });
    }

    next();
  } catch (e) {
    return res.status(500).json({ 
      success: false, 
      message: 'Ошибка проверки прав доступа' 
    });
  }
};

module.exports = adminMiddleware;