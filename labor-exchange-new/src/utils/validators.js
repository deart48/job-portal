export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export const isValidPhone = (phone) => {
  const phoneRegex = /^[\d\s\-+()]{10,20}$/
  return phoneRegex.test(phone)
}

export const isValidINN = (inn) => {
  const innRegex = /^\d{10,12}$/
  return innRegex.test(inn)
}