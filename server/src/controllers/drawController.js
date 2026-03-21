const Draw = require('../models/Draw');
const User = require('../models/User');
const { sendDrawResultEmail, sendWinnerEmail } = require('../utils/emailService');

const PRIZE_DISTRIBUTION = { '5-match': 0.40, '4-match': 0.35, '3-match': 0.25 };
const SUBSCRIPTION_POOL_PERCENT = 0.30; // 30% of subscription revenue goes to prize pool
const MONTHLY_AMOUNT = Number(process.env.MONTHLY_AMOUNT || 1999);

const generateRandomNumbers = () => {
  const nums = new Set();
  while (nums.size < 5) nums.add(Math.floor(Math.random() * 45) + 1);
  return [...nums].sort((a, b) => a - b);
};

const generateAlgorithmicNumbers = async () => {
  const users = await User.find({ 'subscription.status': 'active' }).select('scores');
  const freq = {};
  users.forEach(u => u.scores.forEach(s => { freq[s.value] = (freq[s.value] || 0) + 1; }));

  const sorted = Object.entries(freq).sort((a, b) => b[1] - a[1]);
  const pool = sorted.length >= 5
    ? sorted.slice(0, Math.ceil(sorted.length * 0.6)).map(([v]) => Number(v))
    : Array.from({ length: 45 }, (_, i) => i + 1);

  const nums = new Set();
  while (nums.size < 5) {
    const idx = Math.floor(Math.random() * pool.length);
    nums.add(pool[idx]);
  }
  return [...nums].sort((a, b) => a - b);
};

const matchTier = (userScores, drawNumbers) => {
  const userVals = userScores.map(s => s.value);
  const matches = drawNumbers.filter(n => userVals.includes(n));
  if (matches.length >= 5) return { tier: '5-match', matched: matches };
  if (matches.length === 4) return { tier: '4-match', matched: matches };
  if (matches.length === 3) return { tier: '3-match', matched: matches };
  return null;
};

const calculatePrizePool = (subscriberCount, rollover = 0) => {
  const total = Math.floor(subscriberCount * MONTHLY_AMOUNT * SUBSCRIPTION_POOL_PERCENT) + rollover;
  return {
    total,
    fiveMatch: Math.floor(total * PRIZE_DISTRIBUTION['5-match']),
    fourMatch: Math.floor(total * PRIZE_DISTRIBUTION['4-match']),
    threeMatch: Math.floor(total * PRIZE_DISTRIBUTION['3-match'])
  };
};

const getDraws = async (req, res) => {
  try {
    const draws = await Draw.find().sort({ year: -1, month: -1 }).limit(24);
    res.json({ draws });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getCurrentDraw = async (req, res) => {
  try {
    const now = new Date();
    const draw = await Draw.findOne({ month: now.getMonth() + 1, year: now.getFullYear() });
    res.json({ draw });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getPublishedDraws = async (req, res) => {
  try {
    const draws = await Draw.find({ status: 'published' }).sort({ year: -1, month: -1 }).limit(12);
    res.json({ draws });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getUserDrawParticipation = async (req, res) => {
  try {
    const draws = await Draw.find({ status: 'published' }).sort({ year: -1, month: -1 }).limit(12);
    const userScoresByDraw = draws.map(draw => {
      const winner = draw.winners.find(w => w.userId.toString() === req.user._id.toString());
      return {
        month: draw.month,
        year: draw.year,
        drawNumbers: draw.drawNumbers,
        status: draw.status,
        winner: winner || null
      };
    });
    res.json({ participation: userScoresByDraw });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Admin: create/configure draw
const configureDraw = async (req, res) => {
  try {
    const { month, year, logic } = req.body;

    const existing = await Draw.findOne({ month, year });
    if (existing) return res.status(400).json({ error: 'Draw already exists for this period' });

    const activeSubscribers = await User.countDocuments({ 'subscription.status': 'active' });

    // Check for jackpot rollover from previous month
    const prevMonth = month === 1 ? 12 : month - 1;
    const prevYear = month === 1 ? year - 1 : year;
    const prevDraw = await Draw.findOne({ month: prevMonth, year: prevYear, status: 'published' });
    const rollover = prevDraw?.jackpotRolledOver ? prevDraw.prizePool.fiveMatch : 0;

    const pool = calculatePrizePool(activeSubscribers, rollover);

    const draw = await Draw.create({
      month, year, logic: logic || 'random',
      activeSubscriberCount: activeSubscribers,
      prizePool: { ...pool, jackpotRollover: rollover }
    });

    res.status(201).json({ message: 'Draw configured', draw });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const simulateDraw = async (req, res) => {
  try {
    const draw = await Draw.findById(req.params.id);
    if (!draw) return res.status(404).json({ error: 'Draw not found' });
    if (draw.status === 'published') return res.status(400).json({ error: 'Draw already published' });

    const numbers = draw.logic === 'algorithmic'
      ? await generateAlgorithmicNumbers()
      : generateRandomNumbers();

    const subscribers = await User.find({ 'subscription.status': 'active' }).select('scores');
    const tierWinners = { '5-match': [], '4-match': [], '3-match': [] };

    subscribers.forEach(user => {
      if (user.scores.length === 0) return;
      const result = matchTier(user.scores, numbers);
      if (result) tierWinners[result.tier].push({ userId: user._id, matched: result.matched });
    });

    const winners = [];
    for (const [tier, users] of Object.entries(tierWinners)) {
      if (users.length === 0) continue;
      const poolKey = tier === '5-match' ? 'fiveMatch' : tier === '4-match' ? 'fourMatch' : 'threeMatch';
      const share = Math.floor(draw.prizePool[poolKey] / users.length);
      users.forEach(u => winners.push({
        userId: u.userId,
        tier,
        matchedNumbers: u.matched,
        prizeAmount: share
      }));
    }

    draw.drawNumbers = numbers;
    draw.winners = winners;
    draw.status = 'simulated';
    draw.simulatedAt = new Date();
    await draw.save();

    res.json({ message: 'Draw simulated', draw, summary: { numbers, tierCounts: Object.fromEntries(Object.entries(tierWinners).map(([k, v]) => [k, v.length])) } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const publishDraw = async (req, res) => {
  try {
    const draw = await Draw.findById(req.params.id);
    if (!draw) return res.status(404).json({ error: 'Draw not found' });
    if (draw.status === 'published') return res.status(400).json({ error: 'Already published' });
    if (!draw.drawNumbers?.length) return res.status(400).json({ error: 'Run simulation first' });

    const fiveMatchWinners = draw.winners.filter(w => w.tier === '5-match');
    draw.jackpotRolledOver = fiveMatchWinners.length === 0;
    draw.status = 'published';
    draw.publishedAt = new Date();
    await draw.save();

    // Send emails to all active subscribers
    const subscribers = await User.find({ 'subscription.status': 'active' }).select('email name');
    const drawData = { month: draw.month, year: draw.year, numbers: draw.drawNumbers };
    await Promise.allSettled(subscribers.map(u => sendDrawResultEmail(u.email, u.name, drawData)));

    // Send winner emails
    const winnerIds = draw.winners.map(w => w.userId);
    const winnerUsers = await User.find({ _id: { $in: winnerIds } }).select('email name');
    await Promise.allSettled(draw.winners.map(w => {
      const user = winnerUsers.find(u => u._id.toString() === w.userId.toString());
      if (user) return sendWinnerEmail(user.email, user.name, w.prizeAmount);
    }));

    res.json({ message: 'Draw published', draw });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const updateDrawLogic = async (req, res) => {
  try {
    const { logic } = req.body;
    const draw = await Draw.findByIdAndUpdate(req.params.id, { logic }, { new: true });
    if (!draw) return res.status(404).json({ error: 'Draw not found' });
    res.json({ message: 'Draw logic updated', draw });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { getDraws, getCurrentDraw, getPublishedDraws, getUserDrawParticipation, configureDraw, simulateDraw, publishDraw, updateDrawLogic };
