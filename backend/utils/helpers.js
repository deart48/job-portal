
const formatDate = (date) => {
  if (!date) return null;
  const d = new Date(date);
  return d.toISOString().split('T')[0];
};

const formatDateTime = (date) => {
  if (!date) return null;
  const d = new Date(date);
  return d.toISOString().replace('T', ' ').substring(0, 19);
};

const calculateAge = (birthDate) => {
  if (!birthDate) return null;
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  
  return age;
};


const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};


const toCamelCase = (str) => {
  return str.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
};


const toSnakeCase = (str) => {
  return str.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
};


const objectToCamelCase = (obj) => {
  if (obj === null || typeof obj !== 'object') return obj;
  
  if (Array.isArray(obj)) {
    return obj.map(item => objectToCamelCase(item));
  }
  
  const newObj = {};
  for (const [key, value] of Object.entries(obj)) {
    const camelKey = toCamelCase(key);
    newObj[camelKey] = objectToCamelCase(value);
  }
  return newObj;
};


const objectToSnakeCase = (obj) => {
  if (obj === null || typeof obj !== 'object') return obj;
  
  if (Array.isArray(obj)) {
    return obj.map(item => objectToSnakeCase(item));
  }
  
  const newObj = {};
  for (const [key, value] of Object.entries(obj)) {
    const snakeKey = toSnakeCase(key);
    newObj[snakeKey] = objectToSnakeCase(value);
  }
  return newObj;
};


const removeEmpty = (obj) => {
  const newObj = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== null && value !== undefined && value !== '') {
      newObj[key] = value;
    }
  }
  return newObj;
};


const safeJsonParse = (str, defaultValue = null) => {
  try {
    return JSON.parse(str);
  } catch {
    return defaultValue;
  }
};


const calculateOffset = (page, limit) => {
  return (Math.max(1, page) - 1) * limit;
};


const calculateTotalPages = (totalItems, limit) => {
  return Math.ceil(totalItems / limit) || 1;
};

const createPaginationInfo = (page, limit, total) => {
  return {
    page: parseInt(page) || 1,
    limit: parseInt(limit) || 10,
    total,
    pages: calculateTotalPages(total, limit),
    hasNext: page < calculateTotalPages(total, limit),
    hasPrev: page > 1
  };
};


const formatSalary = (min, max) => {
  if (!min && !max) return 'Не указана';
  if (min && max) return `${min.toLocaleString('ru-RU')} - ${max.toLocaleString('ru-RU')} ₽`;
  if (min) return `от ${min.toLocaleString('ru-RU')} ₽`;
  return `до ${max.toLocaleString('ru-RU')} ₽`;
};

const formatPhone = (phone) => {
  if (!phone) return null;
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 11 && cleaned[0] === '7') {
    return `+7 (${cleaned.slice(1, 4)}) ${cleaned.slice(4, 7)}-${cleaned.slice(7, 9)}-${cleaned.slice(9)}`;
  }
  return phone;
};


const truncate = (str, length = 100) => {
  if (!str || str.length <= length) return str;
  return str.substring(0, length).trim() + '...';
};


const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const log = (message, data = null) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${message}`);
  if (data) console.log(data);
};


const groupBy = (array, key) => {
  return array.reduce((result, item) => {
    const groupKey = item[key];
    if (!result[groupKey]) {
      result[groupKey] = [];
    }
    result[groupKey].push(item);
    return result;
  }, {});
};

const sortBy = (array, key, order = 'asc') => {
  return [...array].sort((a, b) => {
    if (a[key] < b[key]) return order === 'asc' ? -1 : 1;
    if (a[key] > b[key]) return order === 'asc' ? 1 : -1;
    return 0;
  });
};


const unique = (array, key = null) => {
  if (key) {
    const seen = new Set();
    return array.filter(item => {
      const value = item[key];
      if (seen.has(value)) return false;
      seen.add(value);
      return true;
    });
  }
  return [...new Set(array)];
};

module.exports = {
  formatDate,
  formatDateTime,
  calculateAge,
  generateId,
  toCamelCase,
  toSnakeCase,
  objectToCamelCase,
  objectToSnakeCase,
  removeEmpty,
  safeJsonParse,
  calculateOffset,
  calculateTotalPages,
  createPaginationInfo,
  formatSalary,
  formatPhone,
  truncate,
  sleep,
  log,
  groupBy,
  sortBy,
  unique
};