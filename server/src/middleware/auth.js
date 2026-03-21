const { verifyToken } = require('../utils/jwt');
const { generateTokenPair } = require('../utils/jwt');
const User = require('../models/User');

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.header('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const token = authHeader.replace('Bearer ', '');
    let decoded;

    try {
      decoded = verifyToken(token);
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return refreshAndContinue(req, res, next);
      }
      return res.status(401).json({ error: 'Invalid token' });
    }

    const user = await User.findById(decoded.userId).select('-password');
    if (!user || !user.isActive) return res.status(401).json({ error: 'User not found' });

    req.user = user;
    next();
  } catch {
    res.status(500).json({ error: 'Authentication error' });
  }
};

const refreshAndContinue = async (req, res, next) => {
  try {
    const refreshToken = req.header('x-refresh-token');
    if (!refreshToken) return res.status(401).json({ error: 'Token expired' });

    const decoded = verifyToken(refreshToken, true);
    const user = await User.findById(decoded.userId).select('-password');
    if (!user || !user.isActive) return res.status(401).json({ error: 'User not found' });

    const tokens = generateTokenPair(user._id);
    res.set('x-access-token', tokens.accessToken);
    res.set('x-refresh-token', tokens.refreshToken);

    req.user = user;
    next();
  } catch {
    res.status(401).json({ error: 'Session expired. Please log in again.' });
  }
};

const requireAdmin = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
};

const requireSubscription = (req, res, next) => {
  if (!req.user?.isSubscribed()) {
    return res.status(403).json({ error: 'Active subscription required' });
  }
  next();
};

module.exports = { authenticate, requireAdmin, requireSubscription };
