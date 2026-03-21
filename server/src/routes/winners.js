const router = require('express').Router();
const { getMyWinnings, submitProof, getAllWinners, verifyWinner } = require('../controllers/winnerController');
const { authenticate, requireAdmin, requireSubscription } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

router.get('/my', authenticate, requireSubscription, getMyWinnings);
router.post('/:drawId/proof', authenticate, requireSubscription, upload.single('proof'), submitProof);

// Admin
router.get('/', authenticate, requireAdmin, getAllWinners);
router.put('/:drawId/:winnerId/verify', authenticate, requireAdmin, verifyWinner);

module.exports = router;
