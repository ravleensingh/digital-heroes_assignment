const User = require('../models/User');
const OTP = require('../models/OTP');
const { hashPassword, comparePassword } = require('../utils/bcrypt');
const { generateTokenPair } = require('../utils/jwt');
const { createOTP, verifyOTP } = require('../utils/otpService');
const { sendOTPEmail } = require('../utils/emailService');

const signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (await User.findOne({ email })) {
      return res.status(400).json({ error: 'Email already registered' });
    }
    const hashedPassword = await hashPassword(password);
    const otp = await createOTP(email, 'signup', { name, password: hashedPassword });
    // Send email in background (non-blocking)
    sendOTPEmail(email, otp, 'signup').catch(err => console.error('Email send failed:', err));
    res.status(201).json({ message: 'Verification code sent to your email', email });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const verifyEmail = async (req, res) => {
  try {
    const { email, otp } = req.body;
    const doc = await verifyOTP(email, otp, 'signup');
    if (!doc) return res.status(400).json({ error: 'Invalid or expired code' });
    const { name, password } = doc.metadata;
    const user = await User.create({ name, email, password, isVerified: true });
    await OTP.deleteMany({ email, type: 'signup' });
    const tokens = generateTokenPair(user._id);
    res.json({ message: 'Account verified', ...tokens, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !await comparePassword(password, user.password)) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }
    if (!user.isVerified) return res.status(400).json({ error: 'Please verify your email first' });
    if (!user.isActive) return res.status(400).json({ error: 'Account deactivated' });

    // If deletion was scheduled, cancel it on login
    if (user.deletionScheduledAt) {
      user.deletionScheduledAt = null;
    }

    user.lastLogin = new Date();
    await user.save();

    const tokens = generateTokenPair(user._id);
    res.json({ message: 'Login successful', ...tokens, user: { id: user._id, name: user.name, email: user.email, role: user.role, subscription: user.subscription } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: 'No account with that email' });
    const otp = await createOTP(email, 'password-reset');
    // Send email in background (non-blocking)
    sendOTPEmail(email, otp, 'password-reset').catch(err => console.error('Email send failed:', err));
    res.json({ message: 'Reset code sent to your email' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    const doc = await verifyOTP(email, otp, 'password-reset');
    if (!doc) return res.status(400).json({ error: 'Invalid or expired code' });
    const hashed = await hashPassword(newPassword);
    await User.findOneAndUpdate({ email }, { password: hashed });
    res.json({ message: 'Password reset successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('charity.charityId', 'name category images');
    res.json({ user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Send OTP to confirm profile changes
const requestProfileOTP = async (req, res) => {
  try {
    const otp = await createOTP(req.user.email, 'profile-update');
    // Send email in background (non-blocking)
    sendOTPEmail(req.user.email, otp, 'profile-update').catch(err => console.error('Email send failed:', err));
    res.json({ message: 'Confirmation code sent to your email' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Update profile after OTP confirmation
const updateProfile = async (req, res) => {
  try {
    const { name, dob, otp, newPassword } = req.body;

    const doc = await verifyOTP(req.user.email, otp, 'profile-update');
    if (!doc) return res.status(400).json({ error: 'Invalid or expired confirmation code' });

    const updates = {};
    if (name?.trim()) updates.name = name.trim();
    if (dob) updates.dob = new Date(dob);
    if (newPassword) {
      if (newPassword.length < 8 || !/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(newPassword)) {
        return res.status(400).json({ error: 'Password must be 8+ chars with uppercase, lowercase and number' });
      }
      updates.password = await hashPassword(newPassword);
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true })
      .populate('charity.charityId', 'name category images');

    res.json({ message: 'Profile updated successfully', user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Schedule account deletion — only for non-admin users
const scheduleDelete = async (req, res) => {
  try {
    const { password } = req.body;
    if (!password) return res.status(400).json({ error: 'Password is required' });

    const user = await User.findById(req.user._id);
    if (user.role === 'admin') return res.status(403).json({ error: 'Admin accounts cannot be deleted this way' });

    const valid = await comparePassword(password, user.password);
    if (!valid) return res.status(400).json({ error: 'Incorrect password' });

    const deletionDate = new Date();
    deletionDate.setDate(deletionDate.getDate() + 14);

    user.deletionScheduledAt = deletionDate;
    await user.save();

    res.json({ message: 'Account scheduled for deletion', deletionDate });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Cancel scheduled deletion (triggered automatically on login)
const cancelDelete = async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user._id, { deletionScheduledAt: null });
    res.json({ message: 'Account deletion cancelled' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { signup, verifyEmail, login, forgotPassword, resetPassword, getProfile, requestProfileOTP, updateProfile, scheduleDelete, cancelDelete };
