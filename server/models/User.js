const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const User = sequelize.define('User', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  username: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  passwordHash: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'password_hash', // To match legacy DB if needed
  },
  role: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  name: {
    type: DataTypes.STRING,
  },
  providerStatus: {
    type: DataTypes.STRING,
    field: 'provider_status',
  },
  portfolioUrl: {
    type: DataTypes.STRING,
    field: 'portfolio_url',
  },
  phoneNumber: {
    type: DataTypes.STRING,
    field: 'phone_number',
  },
}, {
  tableName: 'users',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false, // Spring Boot model only had createdAt
});

module.exports = User;
