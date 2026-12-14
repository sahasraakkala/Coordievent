const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/reviewController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

// Post review (customer only)
router.post('/', protect, restrictTo('CUSTOMER'), reviewController.addReview);

// Public route to view reviews for a service
router.get('/service/:serviceId', reviewController.getServiceReviews);

module.exports = router;
z