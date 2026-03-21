const User = require('../models/User');
const Draw = require('../models/Draw');
const Charity = require('../models/Charity');

const getUsers = async (req, res) => {
  try {
    const { search, status, page = 1, limit = 20 } = req.query;
    const query = { role: 'user' };

    if (search) query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } }
    ];
    if (status) query['subscription.status'] = status;

    const skip = (page - 1) * limit;
    const [users, total] = await Promise.all([
      User.find(query).select('-password').sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      User.countDocuments(query)
    ]);

    res.json({ users, total, page: Number(page), totalPages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password').populate('charity.charityId', 'name');
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const updateUserScores = async (req, res) => {
  try {
    const { scores } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    user.scores = scores.slice(0, 5).map(s => ({ value: s.value, date: new Date(s.date) }));
    await user.save();
    res.json({ message: 'Scores updated', scores: user.scores });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    user.isActive = !user.isActive;
    await user.save();
    res.json({ message: `User ${user.isActive ? 'activated' : 'deactivated'}`, isActive: user.isActive });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getAnalytics = async (req, res) => {
  try {
    const [
      totalUsers,
      activeSubscribers,
      monthlySubscribers,
      yearlySubscribers,
      totalCharities,
      publishedDraws,
      pendingVerifications
    ] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      User.countDocuments({ 'subscription.status': 'active' }),
      User.countDocuments({ 'subscription.status': 'active', 'subscription.plan': 'monthly' }),
      User.countDocuments({ 'subscription.status': 'active', 'subscription.plan': 'yearly' }),
      Charity.countDocuments({ isActive: true }),
      Draw.countDocuments({ status: 'published' }),
      Draw.aggregate([
        { $match: { status: 'published' } },
        { $unwind: '$winners' },
        { $match: { 'winners.paymentStatus': 'pending', 'winners.proofUrl': { $ne: null } } },
        { $count: 'count' }
      ])
    ]);

    const MONTHLY_AMOUNT = Number(process.env.MONTHLY_AMOUNT || 1999);
    const YEARLY_AMOUNT = Number(process.env.YEARLY_AMOUNT || 19999);
    const totalRevenue = (monthlySubscribers * MONTHLY_AMOUNT) + (yearlySubscribers * YEARLY_AMOUNT);
    const totalPrizePool = Math.floor(totalRevenue * 0.30);

    const charityContributions = await User.aggregate([
      { $match: { 'subscription.status': 'active', 'charity.charityId': { $ne: null } } },
      { $group: { _id: null, total: { $sum: { $multiply: [{ $divide: ['$charity.contributionPercent', 100] }, MONTHLY_AMOUNT] } } } }
    ]);

    const recentUsers = await User.find({ role: 'user' }).select('name email subscription.status createdAt').sort({ createdAt: -1 }).limit(5);

    res.json({
      stats: {
        totalUsers,
        activeSubscribers,
        monthlySubscribers,
        yearlySubscribers,
        totalCharities,
        publishedDraws,
        pendingVerifications: pendingVerifications[0]?.count || 0,
        totalRevenue,
        totalPrizePool,
        totalCharityContributions: Math.floor(charityContributions[0]?.total || 0)
      },
      recentUsers
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const updateUserSubscription = async (req, res) => {
  try {
    const { status, plan } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    if (user.role === 'admin') return res.status(403).json({ error: 'Cannot modify admin subscription' });

    const updates = {};
    if (status) updates['subscription.status'] = status;
    if (plan) updates['subscription.plan'] = plan;

    // If activating, set period dates
    if (status === 'active') {
      const now = new Date();
      const end = new Date(now);
      const p = plan || user.subscription.plan || 'monthly';
      if (p === 'yearly') end.setFullYear(end.getFullYear() + 1);
      else end.setMonth(end.getMonth() + 1);
      updates['subscription.currentPeriodStart'] = now;
      updates['subscription.currentPeriodEnd'] = end;
      updates['subscription.plan'] = p;
    }

    await User.findByIdAndUpdate(req.params.id, updates);
    res.json({ message: 'Subscription updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { getUsers, getUser, updateUserScores, toggleUserStatus, getAnalytics, updateUserSubscription };
