const mongoose = require('mongoose');

const batchSchema = new mongoose.Schema({
  batchId: {
    type: String,
    unique: true,
    required: true,
    index: true
  },
  batchNumber: {
    type: String,
    required: true,
    unique: true
  },
  productName: {
    type: String,
    required: true
  },
  productCode: {
    type: String,
    required: true
  },
  manufacturer: {
    manufacturerId: String,
    name: String,
    location: String
  },
  manufacturingDate: {
    type: Date,
    required: true
  },
  expiryDate: {
    type: Date,
    required: true
  },
  quantity: {
    type: Number,
    required: true
  },
  unitType: String, // tablets, vials, boxes, etc.
  status: {
    type: String,
    enum: ['CREATED', 'IN_TRANSIT', 'DELIVERED', 'FLAGGED', 'QUARANTINED'],
    default: 'CREATED'
  },
  currentLocation: {
    address: String,
    coordinates: {
      latitude: Number,
      longitude: Number
    }
  },
  storageRequirements: {
    temperature: {
      min: Number,
      max: Number
    },
    humidity: {
      min: Number,
      max: Number
    }
  },
  custodyChain: [{
    from: String,
    to: String,
    timestamp: Date,
    eventId: String
  }],
  anomalies: [String], // Array of anomaly IDs
  qrCodes: {
    generated: Boolean,
    count: Number,
    format: String,
    generatedAt: Date
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  createdBy: String,
  lastUpdatedBy: String
}, { timestamps: true });

module.exports = mongoose.model('Batch', batchSchema);
