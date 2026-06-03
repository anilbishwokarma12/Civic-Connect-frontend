export const validateEmail = (email) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

export const validatePhone = (phone) =>
  /^\+?[\d\s\-()]{10,15}$/.test(phone)

export const validatePassword = (password) => {
  const checks = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    number: /\d/.test(password),
    special: /[!@#$%^&*(),.?":{}|<>]/.test(password)
  }
  const score = Object.values(checks).filter(Boolean).length
  return { ...checks, score, isValid: score >= 3, isStrong: score === 4 }
}

export const validateComplaintForm = (form) => {
  const errors = {}
  if (!form.title?.trim()) errors.title = 'Title is required'
  if (form.title?.length > 100) errors.title = 'Title must be under 100 characters'
  if (!form.description?.trim()) errors.description = 'Description is required'
  if (form.description?.length < 20) errors.description = 'Description must be at least 20 characters'
  if (!form.category) errors.category = 'Category is required'
  return { errors, isValid: Object.keys(errors).length === 0 }
}

export const validateImage = (file) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/heic']
  const maxSize = 10 * 1024 * 1024
  if (!allowedTypes.includes(file.type)) return { valid: false, error: 'Invalid file type' }
  if (file.size > maxSize) return { valid: false, error: 'File too large (max 10MB)' }
  return { valid: true }
}