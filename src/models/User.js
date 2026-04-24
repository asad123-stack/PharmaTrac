const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  userId: {
    type: String,
    unique: true,
    required: true,
    index: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true
  },
  name: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['MANUFACTURER_ADMIN', 'MANUFACTURER_USER', 'DISTRIBUTOR_ADMIN', 'DISTRIBUTOR_USER', 
           'PHARMACY_ADMIN', 'PHARMACY_USER', 'REGULATOR_ADMIN', 'REGULATOR_USER', 'SYSTEM_ADMIN'],
    required: true
  },
  organizationId: {
    type: String,
    required: true,
    index: true
  },
  permissions: [String], // Array of permission strings
  status: {
    type: String,
    enum: ['ACTIVE', 'INACTIVE', 'PENDING_APPROVAL', 'SUSPENDED'],
    default: 'PENDING_APPROVAL'
  },
  lastLogin: Date,
  loginAttempts: {
    type: Number,
    default: 0
  },
  lockUntil: Date,
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  approvedBy: String,
  approvedAt: Date
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
