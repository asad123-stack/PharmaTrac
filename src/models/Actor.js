const mongoose = require('mongoose');

const actorSchema = new mongoose.Schema({
  actorId: {
    type: String,
    unique: true,
    required: true,
    index: true
  },
  organizationName: {
    type: String,
    required: true
  },
  actorType: {
    type: String,
    enum: ['MANUFACTURER', 'DISTRIBUTOR', 'PHARMACY', 'REGULATOR', 'LOGISTICS'],
    required: true,
    index: true
  },
  licenseNumber: {
    type: String,
    required: true,
    unique: true
  },
  licenseExpiryDate: {
    type: Date,
    required: true
  },
  licenseStatus: {
    type: String,
    enum: ['ACTIVE', 'EXPIRED', 'SUSPENDED', 'REVOKED'],
    default: 'ACTIVE'
  },
  gstNumber: String,
  businessRegistration: String,
  address: {
    street: String,
    city: String,
    state: String,
    country: String,
    zipCode: String
  },
  coordinates: {
    latitude: Number,
    longitude: Number
  },
  contactPerson: {
    name: String,
    email: String,
    phone: String,
    title: String
  },
  complianceScore: {
    type: Number,
    default: 100,
    min: 0,
    max: 100
  },
  totalBatchesHandled: {
    type: Number,
    default: 0
  },
  anomalyRate: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ['ACTIVE', 'INACTIVE', 'BLOCKED'],
    default: 'ACTIVE'
  },
  apiKey: {
    type: String,
    unique: true,
    sparse: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  lastActivityAt: Date
}, { timestamps: true });

module.exports = mongoose.model('Actor', actorSchema);
