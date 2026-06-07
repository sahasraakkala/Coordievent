const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

router.use(protect);

// Customer routes
router.post('/', restrictTo('CUSTOMER'), bookingController.createBooking);
router.get('/customer', restrictTo('CUSTOMER'), bookingController.getCustomerBookings);

// Provider routes
router.get('/provider', restrictTo('PROVIDER'), bookingController.getProviderBookings);

// Shared
router.put('/:id/status', restrictTo('PROVIDER', 'CUSTOMER'), bookingController.updateBookingStatus);

module.exports = router;
