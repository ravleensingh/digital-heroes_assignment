const router = require('express').Router();
const { getPlans, activateSubscription, cancelSubscription, getSubscriptionStatus } = require('../controllers/subscriptionController');
const { authenticate } = require('../middleware/auth');

router.get('/plans',    getPlans);
router.get('/status',   authenticate, getSubscriptionStatus);
router.post('/activate', authenticate, activateSubscription);
router.post('/cancel',   authenticate, cancelSubscription);

module.exports = router;
