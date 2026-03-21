const router = require('express').Router();
const { signup, verifyEmail, login, forgotPassword, resetPassword, getProfile, requestProfileOTP, updateProfile, scheduleDelete, cancelDelete } = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { rules } = require('../middleware/validation');
const rateLimit = require('express-rate-limit');

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 10, message: { error: 'Too many attempts, try again later' } });

router.post('/signup',           authLimiter, rules.signup, signup);
router.post('/verify-email',     rules.verifyOTP, verifyEmail);
router.post('/login',            authLimiter, rules.login, login);
router.post('/forgot-password',  authLimiter, rules.forgotPassword, forgotPassword);
router.post('/reset-password',   rules.resetPassword, resetPassword);
router.get('/profile',           authenticate, getProfile);
router.post('/profile/otp',      authenticate, requestProfileOTP);
router.put('/profile',           authenticate, updateProfile);
router.post('/delete/schedule',  authenticate, scheduleDelete);
router.post('/delete/cancel',    authenticate, cancelDelete);

module.exports = router;
