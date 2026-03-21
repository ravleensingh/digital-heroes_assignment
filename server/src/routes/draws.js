const router = require('express').Router();
const { getDraws, getCurrentDraw, getPublishedDraws, getUserDrawParticipation, configureDraw, simulateDraw, publishDraw, updateDrawLogic } = require('../controllers/drawController');
const { authenticate, requireAdmin, requireSubscription } = require('../middleware/auth');

// Public
router.get('/published', getPublishedDraws);

// Authenticated subscriber
router.get('/current', authenticate, requireSubscription, getCurrentDraw);
router.get('/my-participation', authenticate, requireSubscription, getUserDrawParticipation);

// Admin
router.get('/', authenticate, requireAdmin, getDraws);
router.post('/', authenticate, requireAdmin, configureDraw);
router.put('/:id/logic', authenticate, requireAdmin, updateDrawLogic);
router.post('/:id/simulate', authenticate, requireAdmin, simulateDraw);
router.post('/:id/publish', authenticate, requireAdmin, publishDraw);

module.exports = router;
