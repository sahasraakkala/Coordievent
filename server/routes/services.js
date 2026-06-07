const express = require('express');
const router = express.Router();
const serviceController = require('../controllers/serviceController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

// Public routes
router.get('/', serviceController.getAllServices);

// Protected routes (Provider only)
router.get('/provider', protect, restrictTo('PROVIDER'), serviceController.getMyServices);
router.post('/', protect, restrictTo('PROVIDER'), serviceController.createService);

// Parameter routes
router.get('/:id', serviceController.getServiceById);
router.put('/:id', protect, restrictTo('PROVIDER'), serviceController.updateService);
router.delete('/:id', protect, restrictTo('PROVIDER'), serviceController.deleteService);

module.exports = router;
