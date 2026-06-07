const { Review, Booking, User } = require('../models');

const addReview = async (req, res) => {
  try {
    const { bookingId, rating, comment } = req.body;

    const booking = await Booking.findByPk(bookingId);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.customerId !== req.user.id) {
      return res.status(403).json({ message: 'You do not have permission to review this booking' });
    }

    if (booking.status !== 'CONFIRMED') {
      return res.status(400).json({ message: 'Can only review confirmed and completed bookings' });
    }

    // Check if review already exists
    const existingReview = await Review.findOne({ where: { bookingId } });
    if (existingReview) {
      return res.status(400).json({ message: 'A review has already been submitted for this booking' });
    }

    const review = await Review.create({
      bookingId,
      rating,
      comment
    });

    res.status(201).json(review);
  } catch (error) {
    console.error('Add review error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

const getServiceReviews = async (req, res) => {
  try {
    const { serviceId } = req.params;

    const reviews = await Review.findAll({
      include: [
        {
          model: Booking,
          as: 'booking',
          where: { serviceId },
          include: [
            {
              model: User,
              as: 'customer',
              attributes: ['id', 'name', 'username']
            }
          ]
        }
      ],
      order: [['created_at', 'DESC']]
    });

    res.json(reviews);
  } catch (error) {
    console.error('Error fetching service reviews:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = {
  addReview,
  getServiceReviews
};
