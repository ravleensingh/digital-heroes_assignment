const Draw = require('../models/Draw');
const User = require('../models/User');

const getMyWinnings = async (req, res) => {
  try {
    const draws = await Draw.find({
      status: 'published',
      'winners.userId': req.user._id
    }).sort({ year: -1, month: -1 });

    const winnings = draws.map(draw => {
      const winner = draw.winners.find(w => w.userId.toString() === req.user._id.toString());
      return {
        drawId: draw._id,
        month: draw.month,
        year: draw.year,
        drawNumbers: draw.drawNumbers,
        tier: winner.tier,
        matchedNumbers: winner.matchedNumbers,
        prizeAmount: winner.prizeAmount,
        paymentStatus: winner.paymentStatus,
        proofUrl: winner.proofUrl,
        proofSubmittedAt: winner.proofSubmittedAt
      };
    });

    const totalWon = winnings.filter(w => w.paymentStatus === 'paid').reduce((sum, w) => sum + w.prizeAmount, 0);
    res.json({ winnings, totalWon });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const submitProof = async (req, res) => {
  try {
    const { drawId } = req.params;
    if (!req.file) return res.status(400).json({ error: 'Proof image required' });

    const draw = await Draw.findById(drawId);
    if (!draw) return res.status(404).json({ error: 'Draw not found' });

    const winner = draw.winners.find(w => w.userId.toString() === req.user._id.toString());
    if (!winner) return res.status(404).json({ error: 'You are not a winner in this draw' });
    if (winner.proofUrl) return res.status(400).json({ error: 'Proof already submitted' });

    winner.proofUrl = `/uploads/${req.file.filename}`;
    winner.proofSubmittedAt = new Date();
    await draw.save();

    res.json({ message: 'Proof submitted successfully', proofUrl: winner.proofUrl });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Admin
const getAllWinners = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const draws = await Draw.find({ status: 'published' })
      .populate('winners.userId', 'name email')
      .sort({ year: -1, month: -1 });

    let allWinners = [];
    draws.forEach(draw => {
      draw.winners.forEach(w => {
        if (!status || w.paymentStatus === status) {
          allWinners.push({
            drawId: draw._id,
            month: draw.month,
            year: draw.year,
            winnerId: w._id,
            user: w.userId,
            tier: w.tier,
            matchedNumbers: w.matchedNumbers,
            prizeAmount: w.prizeAmount,
            paymentStatus: w.paymentStatus,
            proofUrl: w.proofUrl,
            proofSubmittedAt: w.proofSubmittedAt,
            verifiedAt: w.verifiedAt
          });
        }
      });
    });

    const total = allWinners.length;
    const skip = (page - 1) * limit;
    allWinners = allWinners.slice(skip, skip + Number(limit));

    res.json({ winners: allWinners, total, page: Number(page), totalPages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const verifyWinner = async (req, res) => {
  try {
    const { drawId, winnerId } = req.params;
    const { action } = req.body; // 'approve' | 'reject'

    const draw = await Draw.findById(drawId);
    if (!draw) return res.status(404).json({ error: 'Draw not found' });

    const winner = draw.winners.id(winnerId);
    if (!winner) return res.status(404).json({ error: 'Winner not found' });

    winner.paymentStatus = action === 'approve' ? 'paid' : 'rejected';
    winner.verifiedAt = new Date();
    winner.verifiedBy = req.user._id;
    await draw.save();

    res.json({ message: `Winner ${action === 'approve' ? 'approved' : 'rejected'}` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { getMyWinnings, submitProof, getAllWinners, verifyWinner };
