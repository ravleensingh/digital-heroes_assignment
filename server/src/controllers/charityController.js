const Charity = require('../models/Charity');
const User = require('../models/User');

const getCharities = async (req, res) => {
  try {
    const { search, category, page = 1, limit = 12 } = req.query;
    const query = { isActive: true };

    if (search) query.$text = { $search: search };
    if (category) query.category = category;

    const skip = (page - 1) * limit;
    const [charities, total] = await Promise.all([
      Charity.find(query).sort({ isFeatured: -1, createdAt: -1 }).skip(skip).limit(Number(limit)),
      Charity.countDocuments(query)
    ]);

    res.json({ charities, total, page: Number(page), totalPages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getFeaturedCharity = async (req, res) => {
  try {
    const charity = await Charity.findOne({ isFeatured: true, isActive: true });
    res.json({ charity });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getCharity = async (req, res) => {
  try {
    const charity = await Charity.findById(req.params.id);
    if (!charity) return res.status(404).json({ error: 'Charity not found' });
    res.json({ charity });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getCategories = async (req, res) => {
  try {
    const categories = await Charity.distinct('category', { isActive: true });
    res.json({ categories });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const selectCharity = async (req, res) => {
  try {
    const { charityId, contributionPercent } = req.body;

    const charity = await Charity.findById(charityId);
    if (!charity || !charity.isActive) return res.status(404).json({ error: 'Charity not found' });

    const percent = Math.max(10, Math.min(100, Number(contributionPercent) || 10));

    const user = await User.findById(req.user._id);
    const oldCharityId = user.charity?.charityId;

    if (oldCharityId && oldCharityId.toString() !== charityId) {
      await Charity.findByIdAndUpdate(oldCharityId, { $inc: { subscriberCount: -1 } });
    }
    if (!oldCharityId || oldCharityId.toString() !== charityId) {
      await Charity.findByIdAndUpdate(charityId, { $inc: { subscriberCount: 1 } });
    }

    user.charity = { charityId, contributionPercent: percent };
    await user.save();

    res.json({ message: 'Charity updated', charity: user.charity });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Admin
const createCharity = async (req, res) => {
  try {
    const { name, description, category, website, isFeatured } = req.body;
    const images = req.files ? req.files.map(f => `/uploads/${f.filename}`) : [];

    if (isFeatured) await Charity.updateMany({ isFeatured: true }, { isFeatured: false });

    const charity = await Charity.create({ name, description, category, website, images, isFeatured: !!isFeatured });
    res.status(201).json({ message: 'Charity created', charity });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const updateCharity = async (req, res) => {
  try {
    const { name, description, category, website, isFeatured, isActive } = req.body;
    const updates = { name, description, category, website, isActive };
    if (isFeatured !== undefined) {
      if (isFeatured) await Charity.updateMany({ isFeatured: true }, { isFeatured: false });
      updates.isFeatured = isFeatured;
    }
    if (req.files?.length) updates.$push = { images: { $each: req.files.map(f => `/uploads/${f.filename}`) } };

    const charity = await Charity.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!charity) return res.status(404).json({ error: 'Charity not found' });
    res.json({ message: 'Charity updated', charity });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const deleteCharity = async (req, res) => {
  try {
    const charity = await Charity.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!charity) return res.status(404).json({ error: 'Charity not found' });
    res.json({ message: 'Charity deactivated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const donate = async (req, res) => {
  try {
    const { charityId, amount } = req.body;
    if (!amount || amount <= 0) return res.status(400).json({ error: 'Invalid donation amount' });

    const charity = await Charity.findById(charityId);
    if (!charity || !charity.isActive) return res.status(404).json({ error: 'Charity not found' });

    await Charity.findByIdAndUpdate(charityId, { $inc: { totalContributions: amount } });
    res.json({ message: 'Donation recorded successfully', charity: charity.name, amount });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { getCharities, getFeaturedCharity, getCharity, getCategories, selectCharity, donate, createCharity, updateCharity, deleteCharity };
