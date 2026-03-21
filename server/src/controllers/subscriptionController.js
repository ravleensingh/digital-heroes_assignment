const User = require('../models/User');

const PLANS = {
  monthly: { amount: Number(process.env.MONTHLY_AMOUNT || 1999), label: 'Monthly', interval: 'month' },
  yearly:  { amount: Number(process.env.YEARLY_AMOUNT  || 19999), label: 'Yearly',  interval: 'year'  }
};

const getPlans = (req, res) => {
  const monthly = PLANS.monthly.amount;
  const yearly  = PLANS.yearly.amount;
  res.json({
    plans: [
      { id: 'monthly', label: 'Monthly', amount: monthly, currency: 'gbp', interval: 'month', savings: null },
      { id: 'yearly',  label: 'Yearly',  amount: yearly,  currency: 'gbp', interval: 'year',
        savings: `Save £${((monthly * 12 - yearly) / 100).toFixed(2)}` }
    ]
  });
};

// Simulated subscribe — sets subscription active directly (no payment gateway)
const activateSubscription = async (req, res) => {
  try {
    const { plan } = req.body;
    if (!PLANS[plan]) return res.status(400).json({ error: 'Invalid plan' });

    const now   = new Date();
    const end   = new Date(now);
    if (plan === 'monthly') end.setMonth(end.getMonth() + 1);
    else end.setFullYear(end.getFullYear() + 1);

    await User.findByIdAndUpdate(req.user._id, {
      'subscription.status':             'active',
      'subscription.plan':               plan,
      'subscription.currentPeriodStart': now,
      'subscription.currentPeriodEnd':   end,
      'subscription.cancelAtPeriodEnd':  false
    });

    res.json({ message: 'Subscription activated', plan, renewsAt: end });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Simulated cancel — marks cancel at period end
const cancelSubscription = async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user._id, {
      'subscription.cancelAtPeriodEnd': true
    });
    res.json({ message: 'Subscription will cancel at period end' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getSubscriptionStatus = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('subscription');
    res.json({ subscription: user.subscription });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { getPlans, activateSubscription, cancelSubscription, getSubscriptionStatus };
