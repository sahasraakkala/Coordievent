const sequelize = require('../config/database');

const User = require('./User');
const Category = require('./Category');
const Service = require('./Service');
const Booking = require('./Booking');
const Review = require('./Review');
const Availability = require('./Availability');

// User <-> Service (Provider)
User.hasMany(Service, { foreignKey: 'provider_id', as: 'services' });
Service.belongsTo(User, { foreignKey: 'provider_id', as: 'provider' });

// Category <-> Service
Category.hasMany(Service, { foreignKey: 'category_id', as: 'services' });
Service.belongsTo(Category, { foreignKey: 'category_id', as: 'category' });

// User <-> Booking (Customer)
User.hasMany(Booking, { foreignKey: 'customer_id', as: 'bookings' });
Booking.belongsTo(User, { foreignKey: 'customer_id', as: 'customer' });

// Service <-> Booking
Service.hasMany(Booking, { foreignKey: 'service_id', as: 'bookings' });
Booking.belongsTo(Service, { foreignKey: 'service_id', as: 'service' });

// Service <-> Availability
Service.hasMany(Availability, { foreignKey: 'service_id', as: 'availabilities' });
Availability.belongsTo(Service, { foreignKey: 'service_id', as: 'service' });

// Booking <-> Review
Booking.hasOne(Review, { foreignKey: 'booking_id', as: 'review' });
Review.belongsTo(Booking, { foreignKey: 'booking_id', as: 'booking' });

module.exports = {
  sequelize,
  User,
  Category,
  Service,
  Booking,
  Review,
  Availability
};
