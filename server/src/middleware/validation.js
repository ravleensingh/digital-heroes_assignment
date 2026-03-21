const { body, param, validationResult } = require('express-validator');

const handle = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ error: 'Validation failed', details: errors.array() });
  }
  next();
};

const rules = {
  signup: [
    body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Name must be 2–100 characters'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/).withMessage('Password needs uppercase, lowercase, and number'),
    handle
  ],
  login: [
    body('email').isEmail().normalizeEmail(),
    body('password').notEmpty(),
    handle
  ],
  verifyOTP: [
    body('email').isEmail().normalizeEmail(),
    body('otp').isLength({ min: 6, max: 6 }).isNumeric(),
    handle
  ],
  forgotPassword: [body('email').isEmail().normalizeEmail(), handle],
  resetPassword: [
    body('email').isEmail().normalizeEmail(),
    body('otp').isLength({ min: 6, max: 6 }).isNumeric(),
    body('newPassword').isLength({ min: 8 }).matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/),
    handle
  ],
  addScore: [
    body('value').isInt({ min: 1, max: 45 }).withMessage('Score must be between 1 and 45'),
    body('date').isISO8601().withMessage('Valid date required'),
    handle
  ],
  charity: [
    body('name').trim().notEmpty().withMessage('Name required'),
    body('description').trim().notEmpty().withMessage('Description required'),
    body('category').trim().notEmpty().withMessage('Category required'),
    handle
  ],
  mongoId: [
    param('id').isMongoId().withMessage('Invalid ID'),
    handle
  ]
};

module.exports = { rules };
