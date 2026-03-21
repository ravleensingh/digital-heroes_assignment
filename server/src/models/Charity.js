const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  date: { type: Date, required: true },
  description: { type: String, trim: true },
  location: { type: String, trim: true }
}, { _id: true });

const charitySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, required: true, trim: true },
  category: { type: String, required: true, trim: true },
  images: [{ type: String }],
  website: { type: String, trim: true },
  events: { type: [eventSchema], default: [] },
  isFeatured: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  totalContributions: { type: Number, default: 0 },
  subscriberCount: { type: Number, default: 0 }
}, { timestamps: true });

charitySchema.index({ name: 'text', description: 'text', category: 'text' });
charitySchema.index({ isFeatured: 1, isActive: 1 });
charitySchema.index({ category: 1 });

module.exports = mongoose.model('Charity', charitySchema);
