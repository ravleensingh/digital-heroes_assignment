const mongoose = require('mongoose');

const otpSchema = new mongoose.Schema({
  email: { type: String, required: true, lowercase: true },
  otp: { type: String, required: true },
  type: { type: String, enum: ['signup', 'password-reset', 'profile-update'], required: true },
  isUsed: { type: Boolean, default: false },
  expiresAt: { type: Date, required: true },
  metadata: { type: mongoose.Schema.Types.Mixed, default: null }
}, { timestamps: true });

otpSchema.index({ email: 1, type: 1 });
otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('OTP', otpSchema);
