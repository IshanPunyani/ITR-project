const Joi = require('joi')

// Generic validation middleware
const validate = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    })

    if (error) {
      const errors = error.details.map((detail) => ({
        field: detail.path.join('.'),
        message: detail.message,
      }))
      return res.status(400).json({ success: false, errors })
    }

    req.body = value
    next()
  }
}

// Common validation schemas
const schemas = {
  pan: Joi.string().pattern(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/).messages({
    'string.pattern.base': 'PAN must be in format AAAAA1234A',
  }),

  aadhaar: Joi.string().pattern(/^[0-9]{12}$/).messages({
    'string.pattern.base': 'Aadhaar must be 12 digits',
  }),

  email: Joi.string().email(),

  phone: Joi.string().pattern(/^[6-9][0-9]{9}$/).messages({
    'string.pattern.base': 'Enter a valid 10-digit Indian mobile number',
  }),

  assessmentYear: Joi.string().pattern(/^[0-9]{4}-[0-9]{2}$/).messages({
    'string.pattern.base': 'Assessment year must be in format YYYY-YY',
  }),

  amount: Joi.number().min(0).messages({
    'number.min': 'Amount cannot be negative',
  }),
}

module.exports = { validate, schemas }
