const User = require('../models/User');

const getScores = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('scores');
    const scores = [...user.scores].sort((a, b) => new Date(b.date) - new Date(a.date));
    res.json({ scores });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const addScore = async (req, res) => {
  try {
    const { value, date } = req.body;
    const user = await User.findById(req.user._id);

    user.addScore(value, new Date(date));
    await user.save();

    const scores = [...user.scores].sort((a, b) => new Date(b.date) - new Date(a.date));
    res.json({ message: 'Score added', scores });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const updateScore = async (req, res) => {
  try {
    const { scoreId } = req.params;
    const { value, date } = req.body;

    const user = await User.findById(req.user._id);
    const score = user.scores.id(scoreId);
    if (!score) return res.status(404).json({ error: 'Score not found' });

    if (value !== undefined) score.value = value;
    if (date !== undefined) score.date = new Date(date);
    await user.save();

    const scores = [...user.scores].sort((a, b) => new Date(b.date) - new Date(a.date));
    res.json({ message: 'Score updated', scores });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const deleteScore = async (req, res) => {
  try {
    const { scoreId } = req.params;
    const user = await User.findById(req.user._id);
    user.scores = user.scores.filter(s => s._id.toString() !== scoreId);
    await user.save();
    res.json({ message: 'Score deleted', scores: user.scores });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { getScores, addScore, updateScore, deleteScore };
