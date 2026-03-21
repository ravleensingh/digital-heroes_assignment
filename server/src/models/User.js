const mongoose = require('mongoose');

const scoreSchema = new mongoose.Schema({
  value: { type: Number, required: true, min: 1, max: 45 },
  date: { type: Date, required: true }
}, { _id: true });

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  isVerified: { type: Boolean, default: false },
  dob: { type: Date, default: null },

  subscription: {
    status: { type: String, enum: ['active', 'inactive', 'cancelled', 'lapsed'], default: 'inactive' },
    plan: { type: String, enum: ['monthly', 'yearly'], default: null },
    stripeCustomerId: { type: String, default: null },
    stripeSubscriptionId: { type: String, default: null },
    currentPeriodStart: { type: Date, default: null },
    currentPeriodEnd: { type: Date, default: null },
    cancelAtPeriodEnd: { type: Boolean, default: false }
  },

  scores: { type: [scoreSchema], default: [] },

  charity: {
    charityId: { type: mongoose.Schema.Types.ObjectId, ref: 'Charity', default: null },
    contributionPercent: { type: Number, default: 10, min: 10, max: 100 }
  },

  lastLogin: { type: Date, default: Date.now },
  isActive: { type: Boolean, default: true },
  deletionScheduledAt: { type: Date, default: null }
}, {
  timestamps: true,
  toJSON: {
    transform(doc, ret) {
      delete ret.password;
      return ret;
    }
  }
});

userSchema.index({ email: 1 });
userSchema.index({ 'subscription.status': 1 });
userSchema.index({ createdAt: -1 });

userSchema.methods.addScore = function(value, date) {
  this.scores.push({ value, date });
  if (this.scores.length > 5) {
    this.scores.sort((a, b) => new Date(b.date) - new Date(a.date));
    this.scores = this.scores.slice(0, 5);
  }
};

userSchema.methods.isSubscribed = function() {
  return this.subscription.status === 'active' &&
    this.subscription.currentPeriodEnd &&
    new Date(this.subscription.currentPeriodEnd) > new Date();
};

module.exports = mongoose.model('User', userSchema);
