const xss = require('xss');


const xssOptions = {
  whiteList: {}, 
  stripIgnoreTag: true,
  stripIgnoreTagBody: ['script']
};


const sanitizeString = (str) => {
  if (typeof str !== 'string') return str;
  return xss(str.trim(), xssOptions);
};


const sanitizeObject = (obj) => {
  if (obj === null || obj === undefined) return obj;
  
  if (typeof obj === 'string') {
    return sanitizeString(obj);
  }
  
  if (Array.isArray(obj)) {

    const result = obj.map(item => sanitizeObject(item));

    return result;
  }
  
  if (typeof obj === 'object') {
    const sanitized = {};
    for (const [key, value] of Object.entries(obj)) {
      sanitized[key] = sanitizeObject(value);
    }
    return sanitized;
  }
  
  return obj;
};


const sanitizerMiddleware = (req, res, next) => {

  if (req.body) {
    req.body = sanitizeObject(req.body);
  }
  

  if (req.query) {
    req.query = sanitizeObject(req.query);
  }
  

  if (req.params) {
    req.params = sanitizeObject(req.params);
  }
  
  next();
};

module.exports = { sanitizerMiddleware, sanitizeString, sanitizeObject };