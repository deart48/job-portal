const jwt = require('jsonwebtoken');

const optionalAuthMiddleware = (req, res, next) => {
  if (req.method === 'OPTIONS') {
    return next();
  }

  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret_key_123');
      req.user = decoded;
    }
    next();
  } catch (e) {

    next();
  }
};

module.exports = optionalAuthMiddleware;