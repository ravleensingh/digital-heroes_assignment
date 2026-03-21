const router = require('express').Router();
const { getUsers, getUser, updateUserScores, toggleUserStatus, getAnalytics, updateUserSubscription } = require('../controllers/adminController');
const { authenticate, requireAdmin } = require('../middleware/auth');

router.use(authenticate, requireAdmin);

router.get('/analytics',              getAnalytics);
router.get('/users',                  getUsers);
router.get('/users/:id',              getUser);
router.put('/users/:id/scores',       updateUserScores);
router.put('/users/:id/toggle',       toggleUserStatus);
router.put('/users/:id/subscription', updateUserSubscription);

module.exports = router;
