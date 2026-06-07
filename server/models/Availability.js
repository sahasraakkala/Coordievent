const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Availability = sequelize.define('Availability', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  serviceId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'service_id',
  },
  date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    field: 'available_date',
  },
  startTime: {
    type: DataTypes.TIME,
    field: 'start_time',
  },
  endTime: {
    type: DataTypes.TIME,
    field: 'end_time',
  },
  isAvailable: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    field: 'is_available',
  },
}, {
  tableName: 'availability',
  timestamps: false,
});

module.exports = Availability;
