const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

// Public route to retrieve categories
router.get('/', categoryController.getAllCategories);

// Admin-only routes
router.post('/', protect, restrictTo('ADMIN'), categoryController.createCategory);
router.delete('/:id', protect, restrictTo('ADMIN'), categoryController.deleteCategory);

module.exports = router;
