const { Booking, Service, User } = require('../models');
const { Op } = require('sequelize');

const createBooking = async (req, res) => {
  try {
    const { serviceId, startDate, endDate, startTime, endTime } = req.body;
    
    const service = await Service.findByPk(serviceId);
    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }

    const end = endDate || startDate;
    const startT = startTime || '00:00:00';
    const endT = endTime || '23:59:59';

    // Overlap validation
    const overlaps = await Booking.findAll({
      where: {
        serviceId: service.id,
        status: 'CONFIRMED',
        startDate: { [Op.lte]: end },
        endDate: { [Op.gte]: startDate },
        // Simple time overlap check (can be improved depending on exact requirements)
        [Op.or]: [
          {
            startTime: { [Op.lte]: endT },
            endTime: { [Op.gte]: startT }
          }
        ]
      }
    });

    if (overlaps.length > 0) {
      return res.status(400).json({ message: 'Service is already booked and confirmed for these dates and times. Please choose another slot.' });
    }

    const booking = await Booking.create({
      customerId: req.user.id,
      serviceId: service.id,
      startDate,
      endDate: end,
      startTime: startT,
      endTime: endT,
      status: 'PENDING',
      totalPrice: service.price // Basic calculation
    });

    res.status(201).json(booking);
  } catch (error) {
    console.error('Create booking error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

const getCustomerBookings = async (req, res) => {
  try {
    const bookings = await Booking.findAll({
      where: { customerId: req.user.id },
      include: [
        { 
          model: Service, 
          as: 'service',
          include: [{ model: User, as: 'provider', attributes: ['id', 'name', 'username'] }]
        }
      ]
    });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

const getProviderBookings = async (req, res) => {
  try {
    const bookings = await Booking.findAll({
      include: [
        { 
          model: Service, 
          as: 'service',
          where: { providerId: req.user.id }
        },
        {
          model: User,
          as: 'customer',
          attributes: ['id', 'name', 'username', 'email']
        }
      ]
    });
    res.json(bookings);
  } catch (error) {
    console.error('Provider bookings error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

const updateBookingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    const booking = await Booking.findByPk(id, {
      include: [{ model: Service, as: 'service' }]
    });

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (req.user.role === 'CUSTOMER') {
      if (status !== 'CANCELLED') {
        return res.status(400).json({ message: 'Customer can only cancel their bookings.' });
      }
      if (booking.customerId !== req.user.id) {
        return res.status(403).json({ message: 'Customer can only cancel their own bookings.' });
      }
      if (booking.status === 'CANCELLED' || booking.status === 'REJECTED') {
        return res.status(400).json({ message: 'Cannot cancel a booking that is already ' + booking.status });
      }
      
      booking.status = status;
      await booking.save();
      return res.json(booking);
    }

    if (req.user.role === 'PROVIDER') {
      if (booking.service.providerId !== req.user.id) {
        return res.status(403).json({ message: "Provider can only manage their own services' bookings." });
      }
      if (status !== 'CONFIRMED' && status !== 'REJECTED') {
        return res.status(400).json({ message: 'Provider can only CONFIRM or REJECT bookings.' });
      }
      if (booking.status !== 'PENDING') {
        return res.status(400).json({ message: 'Can only transition from PENDING state.' });
      }

      if (status === 'CONFIRMED') {
        // Double check overlaps
        const end = booking.endDate || booking.startDate;
        const startT = booking.startTime || '00:00:00';
        const endT = booking.endTime || '23:59:59';

        const overlaps = await Booking.findAll({
          where: {
            serviceId: booking.service.id,
            status: 'CONFIRMED',
            startDate: { [Op.lte]: end },
            endDate: { [Op.gte]: booking.startDate },
            [Op.or]: [
              {
                startTime: { [Op.lte]: endT },
                endTime: { [Op.gte]: startT }
              }
            ]
          }
        });

        if (overlaps.length > 0) {
          return res.status(400).json({ message: 'Slot was just booked and confirmed by someone else!' });
        }

        booking.status = 'CONFIRMED';
        await booking.save();

        // Auto-reject overlapping pending requests
        const pendingOverlaps = await Booking.findAll({
          where: {
            id: { [Op.ne]: booking.id },
            serviceId: booking.service.id,
            status: 'PENDING',
            startDate: { [Op.lte]: end },
            endDate: { [Op.gte]: booking.startDate },
            [Op.or]: [
              {
                startTime: { [Op.lte]: endT },
                endTime: { [Op.gte]: startT }
              }
            ]
          }
        });

        for (const pending of pendingOverlaps) {
          pending.status = 'REJECTED';
          await pending.save();
        }

        return res.json(booking);
      } else {
        booking.status = 'REJECTED';
        await booking.save();
        return res.json(booking);
      }
    }

    res.status(403).json({ message: 'Unauthorized role' });
  } catch (error) {
    console.error('Update booking error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = {
  createBooking,
  getCustomerBookings,
  getProviderBookings,
  updateBookingStatus
};
