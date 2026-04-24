const mongoose = require('mongoose');

const custodyEventSchema = new mongoose.Schema({
  eventId: {
    type: String,
    unique: true,
    required: true,
    index: true
  },
  batchId: {
    type: String,
    required: true,
    index: true
  },
  eventType: {
    type: String,
    enum: ['CREATED', 'TRANSFER', 'RECEIPT', 'INSPECTION', 'TEMPERATURE_LOG', 'HUMIDITY_LOG'],
    required: true
  },
  fromActor: {
    actorId: String,
    name: String,
    role: String
  },
  toActor: {
    actorId: String,
    name: String,
    role: String
  },
  transferredQuantity: Number,
  location: {
    address: String,
    coordinates: {
      latitude: Number,
      longitude: Number
    }
  },
  environmentalData: {
    temperature: Number,
    humidity: Number,
    pressure: Number
  },
  inspection: {
    packageIntegrity: String, // PASS, FAIL, WARNING
    labelAuthenticity: String, // VERIFIED, SUSPICIOUS, UNVERIFIED
    quantityMatch: Boolean,
    damageNotes: String
  },
  status: {
    type: String,
    enum: ['PENDING', 'RECORDED', 'VERIFIED', 'FAILED'],
    default: 'RECORDED'
  },
  notes: String,
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  },
  recordedAt: {
    type: Date,
    default: Date.now
  },
  recordedBy: String,
  signature: String, // Digital signature
  attachments: [String] // File URLs
}, { timestamps: true });

module.exports = mongoose.model('CustodyEvent', custodyEventSchema);
