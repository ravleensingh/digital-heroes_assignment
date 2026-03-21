const mongoose = require('mongoose');

const winnerSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tier: { type: String, enum: ['5-match', '4-match', '3-match'], required: true },
  matchedNumbers: [{ type: Number }],
  prizeAmount: { type: Number, required: true },
  paymentStatus: { type: String, enum: ['pending', 'paid', 'rejected'], default: 'pending' },
  proofUrl: { type: String, default: null },
  proofSubmittedAt: { type: Date, default: null },
  verifiedAt: { type: Date, default: null },
  verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }
}, { _id: true });

const drawSchema = new mongoose.Schema({
  month: { type: Number, required: true, min: 1, max: 12 },
  year: { type: Number, required: true },
  drawNumbers: [{ type: Number, min: 1, max: 45 }],
  status: { type: String, enum: ['pending', 'simulated', 'published'], default: 'pending' },
  logic: { type: String, enum: ['random', 'algorithmic'], default: 'random' },

  prizePool: {
    total: { type: Number, default: 0 },
    fiveMatch: { type: Number, default: 0 },
    fourMatch: { type: Number, default: 0 },
    threeMatch: { type: Number, default: 0 },
    jackpotRollover: { type: Number, default: 0 }
  },

  activeSubscriberCount: { type: Number, default: 0 },
  winners: { type: [winnerSchema], default: [] },
  jackpotRolledOver: { type: Boolean, default: false },
  publishedAt: { type: Date, default: null },
  simulatedAt: { type: Date, default: null }
}, { timestamps: true });

drawSchema.index({ month: 1, year: 1 }, { unique: true });
drawSchema.index({ status: 1 });

module.exports = mongoose.model('Draw', drawSchema);
