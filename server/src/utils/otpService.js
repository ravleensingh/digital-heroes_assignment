const crypto = require('crypto');
const OTP = require('../models/OTP');

const createOTP = async (email, type, metadata = null) => {
  await OTP.deleteMany({ email, type });
  const otp = crypto.randomInt(100000, 999999).toString();
  await OTP.create({
    email,
    otp,
    type,
    metadata,
    expiresAt: new Date(Date.now() + 10 * 60 * 1000)
  });
  return otp;
};

const verifyOTP = async (email, otp, type) => {
  const doc = await OTP.findOne({
    email, otp, type, isUsed: false,
    expiresAt: { $gt: new Date() }
  });
  if (!doc) return null;
  doc.isUsed = true;
  await doc.save();
  return doc;
};

module.exports = { createOTP, verifyOTP };
