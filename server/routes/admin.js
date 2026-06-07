const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

// Restrict all routes to logged-in admins
router.use(protect);
router.use(restrictTo('ADMIN'));

router.get('/providers', adminController.getAllProviders);
router.put('/providers/:id/approve', adminController.approveProvider);
router.put('/providers/:id/reject', adminController.rejectProvider);

module.exports = router;
