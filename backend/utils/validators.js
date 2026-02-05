
const isValidEmail = (email) => {
  if (!email) return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};


const isValidPhone = (phone) => {
  if (!phone) return false;
  const cleaned = phone.replace(/\D/g, '');
  return cleaned.length >= 10 && cleaned.length <= 12;
};


const isValidINN = (inn) => {
  if (!inn) return false;
  const innRegex = /^\d{10}$|^\d{12}$/;
  if (!innRegex.test(inn)) return false;
  

  if (inn.length === 10) {
    const coefficients = [2, 4, 10, 3, 5, 9, 4, 6, 8];
    let sum = 0;
    for (let i = 0; i < 9; i++) {
      sum += parseInt(inn[i]) * coefficients[i];
    }
    return parseInt(inn[9]) === (sum % 11) % 10;
  }
  
 
  if (inn.length === 12) {
    const coefficients1 = [7, 2, 4, 10, 3, 5, 9, 4, 6, 8];
    const coefficients2 = [3, 7, 2, 4, 10, 3, 5, 9, 4, 6, 8];
    
    let sum1 = 0, sum2 = 0;
    for (let i = 0; i < 10; i++) {
      sum1 += parseInt(inn[i]) * coefficients1[i];
    }
    for (let i = 0; i < 11; i++) {
      sum2 += parseInt(inn[i]) * coefficients2[i];
    }
    
    return parseInt(inn[10]) === (sum1 % 11) % 10 &&
           parseInt(inn[11]) === (sum2 % 11) % 10;
  }
  
  return false;
};


const isValidDate = (dateString) => {
  if (!dateString) return false;
  const date = new Date(dateString);
  return !isNaN(date.getTime());
};

const isDateInPast = (dateString) => {
  if (!isValidDate(dateString)) return false;
  return new Date(dateString) < new Date();
};


const isDateInFuture = (dateString) => {
  if (!isValidDate(dateString)) return false;
  return new Date(dateString) > new Date();
};


const isValidAge = (birthDate, minAge = 14, maxAge = 120) => {
  if (!isValidDate(birthDate)) return false;
  
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  
  return age >= minAge && age <= maxAge;
};


const isValidSalary = (salary) => {
  if (salary === null || salary === undefined || salary === '') return true; 
  const num = Number(salary);
  return !isNaN(num) && num >= 0 && num <= 100000000;
};


const isValidSalaryRange = (min, max) => {
  if (!min && !max) return true;
  if (min && !isValidSalary(min)) return false;
  if (max && !isValidSalary(max)) return false;
  if (min && max && Number(min) > Number(max)) return false;
  return true;
};


const isValidUrl = (url) => {
  if (!url) return true; 
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};


const isValidLength = (str, min = 0, max = Infinity) => {
  if (!str) return min === 0;
  return str.length >= min && str.length <= max;
};


const isEmpty = (value) => {
  if (value === null || value === undefined) return true;
  if (typeof value === 'string') return value.trim() === '';
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value === 'object') return Object.keys(value).length === 0;
  return false;
};


const isNumeric = (value) => {
  if (value === null || value === undefined || value === '') return false;
  return !isNaN(Number(value));
};


const isPositiveNumber = (value) => {
  return isNumeric(value) && Number(value) > 0;
};


const isInteger = (value) => {
  return isNumeric(value) && Number.isInteger(Number(value));
};


const isValidExperience = (years) => {
  if (years === null || years === undefined || years === '') return true;
  const num = Number(years);
  return Number.isInteger(num) && num >= 0 && num <= 70;
};


const isInEnum = (value, allowedValues) => {
  if (!value) return true; 
  return allowedValues.includes(value);
};


const isValidApplicationStatus = (status) => {
  const validStatuses = ['pending', 'approved', 'rejected', 'interview'];
  return isInEnum(status, validStatuses);
};


const isValidEmploymentType = (type) => {
  const validTypes = ['full-time', 'part-time', 'remote', 'internship'];
  return isInEnum(type, validTypes);
};

const isValidEducation = (education) => {
  const validLevels = ['secondary', 'vocational', 'bachelor', 'master', 'phd'];
  return isInEnum(education, validLevels);
};


const isValidCategory = (category) => {
  const validCategories = ['it', 'engineering', 'medicine', 'education', 'finance', 'marketing', 'sales', 'hr', 'legal', 'design', 'service', 'other'];
  return isInEnum(category, validCategories);
};


const isValidIndustry = (industry) => {
  const validIndustries = ['it', 'finance', 'manufacturing', 'retail', 'healthcare', 'education', 'construction', 'logistics', 'other'];
  return isInEnum(industry, validIndustries);
};


const validateObject = (data, rules) => {
  const errors = [];
  
  for (const [field, fieldRules] of Object.entries(rules)) {
    const value = data[field];
    
    for (const rule of fieldRules) {
      const error = rule(value, field, data);
      if (error) {
        errors.push({ field, message: error });
        break; 
      }
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};


const required = (message = 'Поле обязательно') => {
  return (value, field) => {
    if (isEmpty(value)) return message;
    return null;
  };
};


const minLength = (min, message = null) => {
  return (value, field) => {
    if (isEmpty(value)) return null;
    if (value.length < min) {
      return message || `Минимум ${min} символов`;
    }
    return null;
  };
};


const maxLength = (max, message = null) => {
  return (value, field) => {
    if (isEmpty(value)) return null;
    if (value.length > max) {
      return message || `Максимум ${max} символов`;
    }
    return null;
  };
};


const email = (message = 'Неверный формат email') => {
  return (value, field) => {
    if (isEmpty(value)) return null;
    if (!isValidEmail(value)) return message;
    return null;
  };
};


const phone = (message = 'Неверный формат телефона') => {
  return (value, field) => {
    if (isEmpty(value)) return null;
    if (!isValidPhone(value)) return message;
    return null;
  };
};

module.exports = {
  isValidEmail,
  isValidPhone,
  isValidINN,
  isValidDate,
  isDateInPast,
  isDateInFuture,
  isValidAge,
  isValidSalary,
  isValidSalaryRange,
  isValidUrl,
  isValidLength,
  isEmpty,
  isNumeric,
  isPositiveNumber,
  isInteger,
  isValidExperience,
  isInEnum,
  isValidApplicationStatus,
  isValidEmploymentType,
  isValidEducation,
  isValidCategory,
  isValidIndustry,
  
  
  validateObject,
  
 
  required,
  minLength,
  maxLength,
  email,
  phone
};