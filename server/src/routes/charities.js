const router = require('express').Router();
const { getCharities, getFeaturedCharity, getCharity, getCategories, selectCharity, donate, createCharity, updateCharity, deleteCharity } = require('../controllers/charityController');
const { authenticate, requireAdmin } = require('../middleware/auth');
const { rules } = require('../middleware/validation');
const { upload } = require('../middleware/upload');

// Public
router.get('/',          getCharities);
router.get('/featured',  getFeaturedCharity);
router.get('/categories',getCategories);
router.get('/:id',       getCharity);

// Authenticated user
router.post('/select',   authenticate, selectCharity);
router.post('/donate',   authenticate, donate);

// Admin
router.post('/',         authenticate, requireAdmin, upload.array('images', 5), rules.charity, createCharity);
router.put('/:id',       authenticate, requireAdmin, upload.array('images', 5), updateCharity);
router.delete('/:id',    authenticate, requireAdmin, deleteCharity);

module.exports = router;
