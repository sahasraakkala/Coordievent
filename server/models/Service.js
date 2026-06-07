const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Service = sequelize.define('Service', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  providerId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'provider_id',
  },
  categoryId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'category_id',
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
  },
  location: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  price: {
    type: DataTypes.DECIMAL,
    allowNull: false,
  },
  bookingType: {
    type: DataTypes.STRING, // Was ENUM in Java, mapped to VARCHAR
    allowNull: false,
    field: 'booking_type',
  },
  imageUrl: {
    type: DataTypes.STRING,
    field: 'image_url',
  },
}, {
  tableName: 'services',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false,
});

module.exports = Service;
