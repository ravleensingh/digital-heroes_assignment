const router = require('express').Router();
const { getScores, addScore, updateScore, deleteScore } = require('../controllers/scoreController');
const { authenticate, requireSubscription } = require('../middleware/auth');
const { rules } = require('../middleware/validation');

router.use(authenticate, requireSubscription);
router.get('/', getScores);
router.post('/', rules.addScore, addScore);
router.put('/:scoreId', updateScore);
router.delete('/:scoreId', deleteScore);

module.exports = router;
