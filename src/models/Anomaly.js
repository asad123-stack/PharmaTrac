const mongoose = require('mongoose');

const anomalySchema = new mongoose.Schema({
  anomalyId: {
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
  anomalyType: {
    type: String,
    enum: ['GEOGRAPHIC_IMPOSSIBILITY', 'CUSTODY_GAP', 'DUPLICATE_BATCH_ID', 
           'EXPIRED_LICENSE', 'TRANSIT_TIME_ANOMALY', 'TEMPERATURE_DEVIATION',
           'HUMIDITY_DEVIATION', 'SUSPECTED_COUNTERFEIT', 'MANUAL_FLAG'],
    required: true,
    index: true
  },
  severity: {
    type: String,
    enum: ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'],
    required: true,
    index: true
  },
  confidenceScore: {
    type: Number,
    min: 0,
    max: 1,
    default: 0.5
  },
  description: {
    type: String,
    required: true
  },
  detectionReason: String,
  affectedActors: [String], // Actor IDs
  location: {
    address: String,
    coordinates: {
      latitude: Number,
      longitude: Number
    }
  },
  evidence: [String], // URLs or file references
  recommendedAction: {
    type: String,
    enum: ['QUARANTINE_BATCH', 'INVESTIGATE', 'NOTIFY_REGULATOR', 'RECALL', 'NONE'],
    default: 'INVESTIGATE'
  },
  status: {
    type: String,
    enum: ['OPEN', 'INVESTIGATING', 'FLAGGED', 'RESOLVED', 'FALSE_ALARM'],
    default: 'OPEN'
  },
  resolution: String, // Details about resolution
  resolvedBy: String,
  resolvedAt: Date,
  detectedAt: {
    type: Date,
    default: Date.now
  },
  detectedBy: String, // SYSTEM or user ID
  notificationsSent: [{
    recipientId: String,
    sentAt: Date,
    channel: String // EMAIL, SMS, IN_APP
  }]
}, { timestamps: true });

module.exports = mongoose.model('Anomaly', anomalySchema);
